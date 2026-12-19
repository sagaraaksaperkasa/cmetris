"use client";

import { useRef, useState } from "react";
import { chatbotConfig } from "@/data/chatbot-config";

export type ChatRole = "user" | "assistant";

export type ChatMessageState = {
  id: string;
  role: ChatRole;
  content: string;
  status: "loading" | "streaming" | "success" | "abort";
};

type RequestMessage = Pick<ChatMessageState, "role" | "content">;

type RetryRequest = {
  messages: RequestMessage[];
  assistantId: string;
};

class ChatResponseError extends Error {}

const STREAM_RENDER_INTERVAL_MS = 60;

export function useChat() {
  const [messages, setMessages] = useState<ChatMessageState[]>([
    {
      id: "greeting",
      role: "assistant",
      content: chatbotConfig.greeting,
      status: "success",
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaitingForToken, setIsWaitingForToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const retryRequestRef = useRef<RetryRequest | null>(null);
  const messageSequence = useRef(0);

  async function runRequest(request: RetryRequest): Promise<void> {
    if (controllerRef.current) {
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    setError(null);
    setIsStreaming(true);
    setIsWaitingForToken(true);
    let content = "";
    let lastRenderAt = 0;
    let renderTimer: number | null = null;

    function publishContent(status: ChatMessageState["status"]): void {
      lastRenderAt = Date.now();
      setMessages((current) =>
        current.map((message) =>
          message.id === request.assistantId ? { ...message, content, status } : message,
        ),
      );
    }

    function scheduleContentRender(): void {
      const elapsed = Date.now() - lastRenderAt;
      if (elapsed >= STREAM_RENDER_INTERVAL_MS) {
        publishContent("streaming");
        return;
      }

      if (renderTimer === null) {
        renderTimer = window.setTimeout(() => {
          renderTimer = null;
          publishContent("streaming");
        }, STREAM_RENDER_INTERVAL_MS - elapsed);
      }
    }

    setMessages((current) =>
      current.map((message) =>
        message.id === request.assistantId ? { ...message, content: "", status: "loading" } : message,
      ),
    );

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: request.messages }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let responseBody: unknown;
        try {
          responseBody = await response.json();
        } catch {
          responseBody = null;
        }

        const message =
          responseBody &&
          typeof responseBody === "object" &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
            ? responseBody.error
            : "Asisten belum dapat menjawab. Silakan coba lagi.";
        throw new ChatResponseError(message);
      }

      if (!response.body) {
        throw new ChatResponseError("Respons asisten tidak dapat dibaca. Silakan coba lagi.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          content += decoder.decode();
          break;
        }

        content += decoder.decode(value, { stream: true });
        if (content.length > 0) {
          setIsWaitingForToken(false);
          scheduleContentRender();
        }
      }

      setIsWaitingForToken(false);
      if (renderTimer !== null) {
        window.clearTimeout(renderTimer);
        renderTimer = null;
      }
      publishContent("success");
    } catch (requestError) {
      if (renderTimer !== null) {
        window.clearTimeout(renderTimer);
        renderTimer = null;
      }
      if (controller.signal.aborted) {
        setMessages((current) =>
          current
            .filter((message) => message.id !== request.assistantId || message.content.length > 0)
            .map((message) =>
              message.id === request.assistantId ? { ...message, content, status: "abort" } : message,
            ),
        );
      } else {
        setError(
          requestError instanceof ChatResponseError
            ? requestError.message
            : "Koneksi ke asisten terputus. Silakan coba lagi.",
        );
        setMessages((current) =>
          current.map((message) =>
            message.id === request.assistantId
              ? { ...message, content, status: "success" }
              : message,
          ),
        );
      }
    } finally {
      if (renderTimer !== null) {
        window.clearTimeout(renderTimer);
      }
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      setIsStreaming(false);
      setIsWaitingForToken(false);
    }
  }

  function sendMessage(value: string): void {
    const content = value.trim();
    if (!content || controllerRef.current) {
      return;
    }

    const userMessage: ChatMessageState = {
      id: `message-${Date.now()}-${++messageSequence.current}`,
      role: "user",
      content,
      status: "success",
    };
    const assistantId = `message-${Date.now()}-${++messageSequence.current}`;
    const assistantMessage: ChatMessageState = {
      id: assistantId,
      role: "assistant",
      content: "",
      status: "loading",
    };
    const requestMessages = [
      ...messages
        .filter((message) => message.status !== "loading")
        .map(({ role, content: messageContent }) => ({ role, content: messageContent })),
      { role: userMessage.role, content: userMessage.content },
    ].slice(-12);
    const request = { messages: requestMessages, assistantId };

    retryRequestRef.current = request;
    setMessages((current) => [...current, userMessage, assistantMessage]);
    setInput("");
    void runRequest(request);
  }

  function retry(): void {
    const request = retryRequestRef.current;
    if (request && !controllerRef.current) {
      void runRequest(request);
    }
  }

  function stop(): void {
    controllerRef.current?.abort();
  }

  return {
    messages,
    input,
    setInput,
    isStreaming,
    isWaitingForToken,
    error,
    sendMessage,
    retry,
    stop,
  };
}

export type ChatState = ReturnType<typeof useChat>;
