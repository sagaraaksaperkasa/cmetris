"use client";

import { Component, type ReactNode } from "react";
import { Alert, Button, Flex, theme } from "antd";
import styles from "./Chatbot.module.css";

type ChatbotErrorBoundaryProps = {
  children: ReactNode;
};

type ChatbotErrorBoundaryState = {
  error: Error | null;
};

function ChatbotErrorFallback({ error }: { error: Error }) {
  const { token } = theme.useToken();

  return (
    <Flex
      className={styles.errorFallback}
      component="section"
      role="alert"
      style={{ zIndex: token.zIndexPopupBase + 2 }}
    >
      <Alert
        action={
          <Button onClick={() => window.location.reload()} size="small" type="primary">
            Coba lagi
          </Button>
        }
        description={error.message}
        message="Chatbot tidak dapat dimuat"
        showIcon
        type="error"
      />
    </Flex>
  );
}

export default class ChatbotErrorBoundary extends Component<
  ChatbotErrorBoundaryProps,
  ChatbotErrorBoundaryState
> {
  state: ChatbotErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ChatbotErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error("Chatbot widget failed to render", error.name);
  }

  render() {
    const { error } = this.state;
    if (error) {
      if (process.env.NODE_ENV === "production") {
        return null;
      }

      return <ChatbotErrorFallback error={error} />;
    }

    return this.props.children;
  }
}
