import { Typography } from "antd";
import styles from "./Chatbot.module.css";

type ChatMessageProps = {
  content: string;
};

export default function ChatMessage({ content }: ChatMessageProps) {
  return <Typography.Paragraph className={styles.messageText}>{content}</Typography.Paragraph>;
}
