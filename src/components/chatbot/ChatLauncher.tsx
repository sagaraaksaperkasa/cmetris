"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Flex, FloatButton, Tag, theme } from "antd";
import { CloseOutlined, RobotOutlined } from "@ant-design/icons";
import { chatbotConfig } from "@/data/chatbot-config";
import { useChat } from "./useChat";
import { useChatLayoutMode } from "./useChatLayoutMode";
import styles from "./Chatbot.module.css";

const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const launcherRef = useRef<HTMLDivElement>(null);
  const chat = useChat();
  const mode = useChatLayoutMode();
  const { token } = theme.useToken();

  useEffect(() => {
    if (!open) {
      if (hasOpened) {
        launcherRef.current?.querySelector("button")?.focus();
      }
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasOpened, open]);

  function togglePanel(): void {
    if (!open) {
      setHasOpened(true);
    }
    setOpen((current) => !current);
  }

  return (
    <>
      <Flex
        ref={launcherRef}
        className={styles.launcher}
        align="center"
        gap="small"
        data-open={open}
        style={{ zIndex: token.zIndexPopupBase + 2 }}
      >
        {!open && <Tag className={styles.launcherLabel}>{chatbotConfig.launcherLabel}</Tag>}
        <FloatButton
          aria-label={open ? `Tutup ${chatbotConfig.title}` : chatbotConfig.launcherLabel}
          aria-controls="cmetris-chat-panel"
          aria-expanded={open}
          className={styles.launcherButton}
          icon={open ? <CloseOutlined /> : <RobotOutlined />}
          onClick={togglePanel}
          tooltip={chatbotConfig.launcherLabel}
          style={{ position: "static" }}
          type="primary"
        />
      </Flex>
      {hasOpened && (
        <ChatPanel
          open={open}
          chat={chat}
          mode={mode}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
