import {
  APIConnectionTimeoutError,
  APIError,
} from "groq-sdk";
import type { ChatCompletionChunk } from "groq-sdk/resources/chat/completions";
import { buildChatbotSystemPrompt } from "@/lib/chatbot/systemPrompt";
import { getGroqClient, getGroqModel } from "@/lib/groq";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 64 * 1024;
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_MESSAGES = 12;
const RATE_LIMIT_REQUESTS = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
const REQUEST_TIMEOUT_MS = 30_000;
const encoder = new TextEncoder();

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

class RequestError extends Error {
  constructor(
    readonly status: 400 | 413,
    message: string,
  ) {
    super(message);
  }
}

const rateLimitEntries = new Map<string, RateLimitEntry>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return request.headers.get("x-real-ip") ?? forwardedFor?.split(",")[0]?.trim() ?? "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  // This in-memory limit is per server instance; use managed shared storage in production.
  for (const [entryIp, entry] of rateLimitEntries) {
    if (entry.resetAt <= now) {
      rateLimitEntries.delete(entryIp);
    }
  }

  const current = rateLimitEntries.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitEntries.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  current.count += 1;
  return current.count > RATE_LIMIT_REQUESTS;
}

async function readLimitedBody(request: Request): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    throw new RequestError(413, "Percakapan terlalu besar untuk diproses. Muat ulang lalu coba lagi.");
  }

  const reader = request.body?.getReader();
  if (!reader) {
    throw new RequestError(400, "Permintaan tidak dapat dibaca. Silakan kirim ulang.");
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // The request is already being rejected; cancellation errors do not change the response.
        }
        throw new RequestError(413, "Percakapan terlalu besar untuk diproses. Muat ulang lalu coba lagi.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new RequestError(400, "Permintaan tidak dapat dibaca. Silakan kirim ulang.");
  }
}

function getChatMessages(body: unknown): ChatMessage[] {
  if (!body || typeof body !== "object" || !("messages" in body) || !Array.isArray(body.messages)) {
    throw new RequestError(400, "Pesan chat tidak valid. Silakan kirim ulang.");
  }

  const messages = body.messages as unknown[];
  if (messages.length === 0) {
    throw new RequestError(400, "Tulis pesan sebelum mengirim ke asisten.");
  }

  const validatedMessages: ChatMessage[] = [];
  for (const message of messages) {
    if (!message || typeof message !== "object" || !("role" in message) || !("content" in message)) {
      throw new RequestError(400, "Pesan chat tidak valid. Silakan kirim ulang.");
    }

    const role = message.role;
    const content = message.content;
    if (role !== "user" && role !== "assistant") {
      throw new RequestError(400, "Jenis pesan tidak didukung. Silakan kirim ulang.");
    }

    if (typeof content !== "string" || [...content].length > MAX_MESSAGE_LENGTH) {
      throw new RequestError(400, "Pesan maksimal 500 karakter. Silakan ringkas pesan Anda.");
    }

    validatedMessages.push({ role, content });
  }

  const recentMessages = validatedMessages.slice(-MAX_HISTORY_MESSAGES);
  if (
    !recentMessages.some((message) => message.role === "user" && message.content.trim().length > 0) ||
    recentMessages.some((message) => message.content.trim().length === 0)
  ) {
    throw new RequestError(400, "Tulis pesan sebelum mengirim ke asisten.");
  }

  return recentMessages;
}

function jsonError(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

function getUpstreamErrorResponse(error: unknown, timedOut: boolean): Response {
  if (timedOut || error instanceof APIConnectionTimeoutError) {
    return jsonError(504, "Respons membutuhkan waktu terlalu lama. Silakan coba lagi.");
  }

  if (error instanceof APIError && error.status === 429) {
    return jsonError(429, "Asisten sedang menerima banyak pesan. Coba lagi dalam satu menit.");
  }

  console.error("Groq chat request failed.");
  return jsonError(502, "Koneksi ke asisten sedang terganggu. Silakan coba lagi.");
}

export async function POST(request: Request): Promise<Response> {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return jsonError(429, "Asisten sedang menerima banyak pesan. Coba lagi dalam satu menit.");
  }

  let messages: ChatMessage[];
  try {
    messages = getChatMessages(await readLimitedBody(request));
  } catch (error) {
    if (error instanceof RequestError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(400, "Permintaan tidak dapat dibaca. Silakan kirim ulang.");
  }

  if (!process.env.GROQ_API_KEY?.trim()) {
    console.error("Groq API key is not configured.");
    return jsonError(500, "Asisten sedang mengalami kendala. Silakan coba beberapa saat lagi.");
  }

  const abortController = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    abortController.abort();
  }, REQUEST_TIMEOUT_MS);
  const abortOnDisconnect = () => abortController.abort();
  request.signal.addEventListener("abort", abortOnDisconnect, { once: true });

  let iterator: AsyncIterator<ChatCompletionChunk>;
  let firstChunk: IteratorResult<ChatCompletionChunk>;
  try {
    const stream = await getGroqClient().chat.completions.create(
      {
        model: getGroqModel(),
        messages: [{ role: "system", content: buildChatbotSystemPrompt() }, ...messages],
        max_completion_tokens: 400,
        reasoning_effort: "low",
        include_reasoning: false,
        stream: true,
      },
      { signal: abortController.signal },
    );
    iterator = stream[Symbol.asyncIterator]();
    firstChunk = await iterator.next();
  } catch (error) {
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", abortOnDisconnect);
    return getUpstreamErrorResponse(error, timedOut);
  }

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      void (async () => {
        try {
          const sendChunk = (chunk: IteratorResult<ChatCompletionChunk>) => {
            if (chunk.done) {
              return;
            }
            const content = chunk.value.choices[0]?.delta.content;
            if (typeof content === "string" && content.length > 0) {
              controller.enqueue(encoder.encode(content));
            }
          };

          sendChunk(firstChunk);
          while (!abortController.signal.aborted) {
            const chunk = await iterator.next();
            if (chunk.done) {
              break;
            }
            sendChunk(chunk);
          }
          if (timedOut) {
            controller.error(new Error("Groq response stream timed out."));
          } else if (!abortController.signal.aborted) {
            controller.close();
          }
        } catch {
          if (timedOut) {
            controller.error(new Error("Groq response stream timed out."));
          } else if (!abortController.signal.aborted) {
            console.error("Groq response stream failed.");
            controller.error(new Error("Groq response stream failed."));
          }
        } finally {
          clearTimeout(timeout);
          request.signal.removeEventListener("abort", abortOnDisconnect);
        }
      })();
    },
    cancel() {
      abortController.abort();
      clearTimeout(timeout);
      request.signal.removeEventListener("abort", abortOnDisconnect);
    },
  });

  return new Response(body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
