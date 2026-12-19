"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown, { type Components } from "react-markdown";
import type { CSSProperties } from "react";
import {
  Alert,
  Avatar,
  Button,
  Divider,
  Flex,
  Input,
  Spin,
  theme,
  Typography,
} from "antd";
import type { TextAreaRef } from "antd/es/input/TextArea";
import {
  ArrowDownOutlined,
  CloseOutlined,
  RobotOutlined,
  SendOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { chatbotConfig } from "@/data/chatbot-config";
import type { ChatState } from "./useChat";
import type { ChatLayoutMode } from "./useChatLayoutMode";
import { useVisualViewport } from "./useVisualViewport";
import styles from "./Chatbot.module.css";

type ChatPanelProps = {
  open: boolean;
  chat: ChatState;
  mode: ChatLayoutMode;
  onClose: () => void;
};

type ChatPanelContentProps = Omit<ChatPanelProps, "mode"> & {
  viewportRevision: string | undefined;
};

type ChatPanelStyle = CSSProperties & {
  "--chat-content-padding": string;
  "--chat-wide-gutter": string;
  "--chat-narrow-gutter": string;
  "--chat-visual-height"?: string;
  "--chat-visual-top"?: string;
};

const markdownBaseUrl = "https://cmetris.invalid";
const markdownComponents: Components = {
  img: ({ alt }) => alt ?? null,
};

function transformMarkdownUrl(url: string, key: string): string {
  if (key !== "href") {
    return "";
  }

  const candidate = url.trim();
  if (!candidate || /[\u0000-\u001f\u007f]/.test(candidate) || /^[/\\]{2}/.test(candidate)) {
    return "";
  }

  try {
    const parsedUrl = new URL(candidate, markdownBaseUrl);
    if (
      parsedUrl.protocol === "http:" ||
      parsedUrl.protocol === "https:" ||
      parsedUrl.protocol === "mailto:" ||
      parsedUrl.protocol === "tel:"
    ) {
      return candidate;
    }
  } catch {
    return "";
  }

  return "";
}

function usePageScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) {
      return;
    }

    const body = document.body;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = root.style.overflow;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    return () => {
      body.style.position = previousBodyStyles.position;
      body.style.top = previousBodyStyles.top;
      body.style.left = previousBodyStyles.left;
      body.style.right = previousBodyStyles.right;
      body.style.width = previousBodyStyles.width;
      body.style.overflow = previousBodyStyles.overflow;
      root.style.overflow = previousRootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [active]);
}

function ChatPanelContent({
  open,
  chat,
  onClose,
  viewportRevision,
}: ChatPanelContentProps) {
  const router = useRouter();
  const inputRef = useRef<TextAreaRef>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const shouldFollowMessages = useRef(true);
  const [showLatestButton, setShowLatestButton] = useState(false);
  const { token } = theme.useToken();
  const lastMessage = chat.messages[chat.messages.length - 1];
  const showQuickReplies = lastMessage?.role === "assistant" && !chat.isStreaming;
  const latestCompletedAssistant = [...chat.messages]
    .reverse()
    .find((message) => message.role === "assistant" && message.status === "success");

  useEffect(() => {
    if (!open) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open || viewportRevision === undefined) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (shouldFollowMessages.current && messageListRef.current) {
        messageListRef.current.scrollTo({
          top: messageListRef.current.scrollHeight,
          behavior: "auto",
        });
      }

      const input = inputRef.current?.nativeElement;
      if (input && document.activeElement === input) {
        input.scrollIntoView({ block: "nearest" });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [open, viewportRevision]);

  useEffect(() => {
    if (shouldFollowMessages.current && messageListRef.current) {
      messageListRef.current.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: "auto",
      });
    }
  }, [chat.messages]);

  function scrollToLatest(): void {
    shouldFollowMessages.current = true;
    setShowLatestButton(false);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function handleSubmit(): void {
    chat.sendMessage(chat.input);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSubmit();
    }
  }

  function handleQuickReply(key: string): void {
    const quickReply = chatbotConfig.quickReplies.find((item) => item.key === key);
    if (!quickReply) {
      return;
    }

    if (quickReply.key === "survey") {
      router.push(chatbotConfig.consultationHref);
      onClose();
      return;
    }

    if ("prompt" in quickReply) {
      chat.sendMessage(quickReply.prompt);
    }
  }

  return (
    <Flex className={styles.panelContent} gap={0} vertical>
      <Flex className={styles.panelHeader} align="center" justify="space-between">
        <Flex align="center" gap="small">
          <Avatar
            aria-label={chatbotConfig.title}
            className={styles.brandAvatar}
            icon={<RobotOutlined />}
            src="/logo-circle.webp"
          />
          <Flex vertical gap={0} className={styles.headerCopy}>
            <Flex align="center" gap="small" wrap>
              <Typography.Text strong>{chatbotConfig.title}</Typography.Text>
            </Flex>
            <Typography.Text type="secondary" className={styles.subtitle}>
              {chatbotConfig.subtitle}
            </Typography.Text>
          </Flex>
        </Flex>
        <Button
          aria-label="Tutup chat"
          className={styles.closeButton}
          icon={<CloseOutlined />}
          onClick={onClose}
          type="text"
        />
      </Flex>

      <Flex
        ref={messageListRef}
        className={styles.messages}
        component="section"
        aria-label={`Percakapan dengan ${chatbotConfig.title}`}
        aria-live="polite"
        aria-busy={chat.isStreaming}
        role="log"
        vertical
        onScroll={(event) => {
          const element = event.currentTarget;
          const isNearBottom =
            element.scrollHeight - element.scrollTop - element.clientHeight <= token.marginLG;
          shouldFollowMessages.current = isNearBottom;
          setShowLatestButton(!isNearBottom);
        }}
      >
        <Flex className={styles.messageList} vertical gap="small">
          {chat.messages.map((message, index) => {
            const showAvatar =
              message.role === "assistant" &&
              (index === 0 || chat.messages[index - 1]?.role !== "assistant");

            return (
            <Flex
              key={message.id}
              className={styles.messageRow}
              align="start"
              justify={message.role === "assistant" ? "flex-start" : "flex-end"}
              gap="small"
            >
              {showAvatar && (
                <Avatar
                  className={styles.messageAvatar}
                  size="small"
                  icon={<RobotOutlined />}
                  src="/logo-circle.webp"
                  aria-label={chatbotConfig.title}
                />
              )}
              <Flex
                className={`${styles.messageBubble} ${
                  message.role === "assistant" ? styles.assistantBubble : styles.userBubble
                }`}
                vertical
              >
                {message.content ? (
                  <ReactMarkdown
                    components={markdownComponents}
                    skipHtml
                    urlTransform={transformMarkdownUrl}
                  >
                    {message.content}
                  </ReactMarkdown>
                ) : message.status === "loading" && chat.isWaitingForToken ? (
                  <Spin size="small" />
                ) : null}
              </Flex>
            </Flex>
            );
          })}
        </Flex>
        {showLatestButton && (
          <Button
            aria-label="Ke pesan terbaru"
            className={styles.latestButton}
            icon={<ArrowDownOutlined />}
            onClick={scrollToLatest}
            size="small"
          >
            Ke pesan terbaru
          </Button>
        )}
        <Typography.Text
          aria-atomic="true"
          aria-live="polite"
          className={styles.screenReaderOnly}
          key={latestCompletedAssistant?.id}
        >
          {!chat.isStreaming && latestCompletedAssistant
            ? "Jawaban asisten selesai."
            : ""}
        </Typography.Text>
        {chat.error && (
          <Alert
            className={styles.errorAlert}
            action={
              <Button onClick={chat.retry} size="small" type="text">
                Coba lagi
              </Button>
            }
            title={chat.error}
            showIcon
            type="error"
          />
        )}
        {showQuickReplies && (
          <Flex className={styles.quickReplies} gap="small" wrap>
            {chatbotConfig.quickReplies.map(({ key, label }) => (
              <Button key={key} onClick={() => handleQuickReply(key)} size="small">
                {label}
              </Button>
            ))}
          </Flex>
        )}
      </Flex>

      <Divider className={styles.divider} />

      <Flex className={styles.composer} vertical gap="small">
        <Flex align="end" className={styles.inputRow} gap="small">
          <Input.TextArea
            ref={inputRef}
            autoSize={{ minRows: 1, maxRows: 4 }}
            className={styles.input}
            autoComplete="off"
            enterKeyHint="send"
            onChange={(event) => chat.setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={chatbotConfig.inputPlaceholder}
            size="large"
            value={chat.input}
            aria-label={chatbotConfig.inputPlaceholder}
          />
          {chat.isStreaming ? (
            <Button
              aria-label="Hentikan respons"
              className={styles.sendButton}
              icon={<StopOutlined />}
              onClick={chat.stop}
              type="primary"
            />
          ) : (
            <Button
              aria-label="Kirim pesan"
              className={styles.sendButton}
              disabled={!chat.input.trim()}
              icon={<SendOutlined />}
              onClick={handleSubmit}
              type="primary"
            />
          )}
        </Flex>
        <Typography.Text className={styles.disclaimer} type="secondary">
          {chatbotConfig.disclaimer}
        </Typography.Text>
      </Flex>
    </Flex>
  );
}

export default function ChatPanel({ open, chat, mode, onClose }: ChatPanelProps) {
  const viewport = useVisualViewport(open && mode === "sheet");
  const panelRef = useRef<HTMLElement>(null);
  const { token } = theme.useToken();

  usePageScrollLock(open && mode === "sheet");

  const content = (
    <ChatPanelContent
      open={open}
      chat={chat}
      onClose={onClose}
      viewportRevision={viewport ? `${viewport.height}:${viewport.offsetTop}` : undefined}
    />
  );
  const panelStyle: ChatPanelStyle = {
    zIndex: token.zIndexPopupBase + 1,
    "--chat-content-padding": `${token.padding}px`,
    "--chat-wide-gutter": `${token.marginSM}px`,
    "--chat-narrow-gutter": `${token.marginXS}px`,
    ...(mode === "sheet" && viewport
      ? {
          "--chat-visual-height": `${viewport.height}px`,
          "--chat-visual-top": `${viewport.offsetTop}px`,
        }
      : {}),
  };
  return (
    <Flex
      ref={panelRef}
      className={mode === "sheet" ? styles.sheetPanel : styles.desktopPanel}
      component="section"
      id="cmetris-chat-panel"
      role="dialog"
      aria-label={chatbotConfig.title}
      aria-modal={mode === "sheet"}
      aria-hidden={!open}
      data-open={open}
      vertical
      onKeyDown={(event) => {
        if (mode === "sheet" && event.key === "Tab") {
          const focusable = Array.from(
            panelRef.current?.querySelectorAll<HTMLElement>(
              'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
            ) ?? [],
          ).filter((element) => element.getClientRects().length > 0);
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (
            (event.shiftKey && document.activeElement === first && last) ||
            (!event.shiftKey && document.activeElement === last && first)
          ) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }
      }}
      style={panelStyle}
    >
      {content}
    </Flex>
  );
}
