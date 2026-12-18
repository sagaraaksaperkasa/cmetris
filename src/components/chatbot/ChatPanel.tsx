"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Avatar,
  Button,
  Divider,
  Drawer,
  Flex,
  Grid,
  Input,
  Spin,
  Typography,
} from "antd";
import type { TextAreaRef } from "antd/es/input/TextArea";
import { CloseOutlined, RobotOutlined, SendOutlined, StopOutlined } from "@ant-design/icons";
import { chatbotConfig } from "@/data/chatbot-config";
import type { ChatState } from "./useChat";
import ChatMessage from "./ChatMessage";
import styles from "./Chatbot.module.css";

type ChatPanelProps = {
  open: boolean;
  chat: ChatState;
  onClose: () => void;
};

function getMobileDrawerSize(): number {
  const heightToken = getComputedStyle(document.body).getPropertyValue("--design-chat-drawer-height").trim();
  const heightValue = Number.parseFloat(heightToken);
  return heightToken.endsWith("dvh") && Number.isFinite(heightValue)
    ? Math.round((window.innerHeight * heightValue) / 100)
    : window.innerHeight;
}

function ChatPanelContent({ open, chat, onClose }: ChatPanelProps) {
  const router = useRouter();
  const inputRef = useRef<TextAreaRef>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const shouldFollowMessages = useRef(true);
  const lastMessage = chat.messages.at(-1);
  const showQuickReplies = lastMessage?.role === "assistant" && !chat.isStreaming;

  useEffect(() => {
    if (!open) {
      return;
    }

    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (shouldFollowMessages.current && messageListRef.current) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      messageListRef.current.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }, [chat.messages]);

  function handleSubmit(): void {
    chat.sendMessage(chat.input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === "Enter" && !event.shiftKey) {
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
    <Flex className={styles.panelContent} vertical>
      <Flex className={styles.panelHeader} align="center" justify="space-between">
        <Flex align="center" gap="small">
          <Avatar className={styles.brandAvatar}>{chatbotConfig.brandInitials}</Avatar>
          <Flex vertical gap={0}>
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
          shape="circle"
          type="text"
        />
      </Flex>

      <Flex
        ref={messageListRef}
        className={styles.messages}
        component="section"
        aria-label={`Percakapan dengan ${chatbotConfig.title}`}
        aria-live="polite"
        role="log"
        vertical
        onScroll={(event) => {
          const element = event.currentTarget;
          shouldFollowMessages.current = element.scrollTop + element.clientHeight >= element.scrollHeight;
        }}
      >
        <Flex className={styles.messageList} vertical gap="small">
          {chat.messages.map((message) => (
            <Flex
              key={message.id}
              className={styles.messageRow}
              align="start"
              justify={message.role === "assistant" ? "flex-start" : "flex-end"}
              gap="small"
            >
              {message.role === "assistant" && (
                <Avatar
                  className={styles.messageAvatar}
                  size="small"
                  icon={<RobotOutlined />}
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
                  <ChatMessage content={message.content} />
                ) : message.status === "loading" && chat.isWaitingForToken ? (
                  <Spin size="small" />
                ) : null}
              </Flex>
            </Flex>
          ))}
        </Flex>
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
            autoSize={{ minRows: 1, maxRows: 3 }}
            className={styles.input}
            maxLength={500}
            onChange={(event) => chat.setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={chatbotConfig.inputPlaceholder}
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

export default function ChatPanel({ open, chat, onClose }: ChatPanelProps) {
  const screens = Grid.useBreakpoint();
  const [mobileDrawerSize, setMobileDrawerSize] = useState(getMobileDrawerSize);
  const content = <ChatPanelContent open={open} chat={chat} onClose={onClose} />;

  useEffect(() => {
    const updateDrawerSize = () => setMobileDrawerSize(getMobileDrawerSize());
    window.addEventListener("resize", updateDrawerSize);
    return () => window.removeEventListener("resize", updateDrawerSize);
  }, []);

  if (!screens.md) {
    return (
      <Drawer
        aria-label={chatbotConfig.title}
        className={styles.mobileDrawer}
        closable={false}
        destroyOnHidden={false}
        keyboard
        onClose={onClose}
        open={open}
        placement="bottom"
        size={mobileDrawerSize}
        styles={{
          body: { display: "flex", minHeight: 0, overflow: "hidden", padding: 0 },
          section: {
            background: "var(--design-elevated)",
            border: "var(--design-modal-border-width) solid var(--design-border)",
            borderRadius: "var(--design-chat-panel-radius) var(--design-chat-panel-radius) 0 0",
          },
        }}
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Flex
      className={styles.desktopPanel}
      component="section"
      id="cmetris-chat-panel"
      role="dialog"
      aria-label={chatbotConfig.title}
      aria-modal={false}
      aria-hidden={!open}
      data-open={open}
      vertical
    >
      {content}
    </Flex>
  );
}
