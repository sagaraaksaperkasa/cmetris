"use client";

import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Alert,
  Divider,
  Flex,
  Table,
  Typography,
} from "antd";
import type { TableColumnsType } from "antd";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  memo,
  useContext,
  type ReactElement,
  type ReactNode,
} from "react";
import styles from "./Chatbot.module.css";

type MarkdownComponentProps = {
  alt?: string;
  children?: ReactNode;
  className?: string;
  href?: string;
  marker?: string;
  start?: number;
};

type TableRowData = {
  key: string;
  [key: string]: ReactNode;
};

type ListContextValue = {
  depth: number;
};

type MarkdownMessageProps = {
  content: string;
  streaming?: boolean;
};

const listLabelPattern =
  /^(\s*(?:[-*+]|\d+[.)])\s+|[•·‣]\s+)(?:\*\*)?([^*:\n]+?)(?::)?(?:\*\*)?\s*[:：]?\s*$/;
const listItemPattern = /^(\s*(?:[-*+]|\d+[.)])\s+|[•·‣]\s+)(.+?)\s*$/;
const listContext = createContext<ListContextValue>({
  depth: 0,
});
const relativeUrlBase = "https://cmetris.invalid";

function normalizeSplitLabelValues(content: string): string {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const normalized: string[] = [];
  let inCodeFence = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\s*(```|~~~)/.test(line)) {
      inCodeFence = !inCodeFence;
      normalized.push(line);
      continue;
    }

    const standaloneColon = inCodeFence ? null : /^\s*[:：]\s*(.*)$/.exec(line);
    if (standaloneColon) {
      let labelIndex = normalized.length - 1;
      while (labelIndex >= 0 && normalized[labelIndex].trim() === "") {
        labelIndex -= 1;
      }

      const previousLine = normalized[labelIndex] ?? "";
      const previousLabel = listItemPattern.exec(previousLine);
      if (previousLabel) {
        const marker = previousLabel[1].replace(/[•·‣]/, "-");
        const rawLabel = previousLabel[2].trim();
        const boldLabel = /^\*\*(.+?)\*\*\s*[:：]?\s*$/.exec(rawLabel);
        const labelText = (boldLabel?.[1] ?? rawLabel).replace(/[:：]\s*$/, "").trim();
        const formattedLabel =
          boldLabel || !rawLabel.includes("*")
            ? `**${labelText}:**`
            : `${rawLabel.replace(/[:：]\s*$/, "")}:`;
        let value = standaloneColon[1].trim();
        let valueIndex = index;
        if (!value) {
          const nextLine = lines[index + 1]?.trim() ?? "";
          if (nextLine && !/^([-*+•·‣]|\d+[.)]|#{1,6}\s)/.test(nextLine)) {
            value = nextLine;
            valueIndex += 1;
          }
        }

        normalized.splice(labelIndex + 1);
        normalized[labelIndex] = `${marker}${formattedLabel}${value ? ` ${value}` : ""}`;
        index = valueIndex;
        continue;
      }
    }

    const label = inCodeFence ? null : listLabelPattern.exec(line);
    if (!label) {
      normalized.push(line);
      continue;
    }

    let valueIndex = index + 1;
    let blankLines = 0;
    while (lines[valueIndex]?.trim() === "" && blankLines < 2) {
      valueIndex += 1;
      blankLines += 1;
    }

    const separatedValue = /^\s*[:：]\s*(.*)$/.exec(lines[valueIndex] ?? "");
    if (!separatedValue) {
      normalized.push(line);
      continue;
    }

    let value = separatedValue[1].trim();
    if (!value) {
      const nextLine = lines[valueIndex + 1]?.trim() ?? "";
      if (nextLine && !/^([-*+•·‣]|\d+[.)]|#{1,6}\s)/.test(nextLine)) {
        value = nextLine;
        valueIndex += 1;
      }
    }

    const listMarker = label[1].replace(/[•·‣]/, "-");
    normalized.push(`${listMarker}**${label[2].trim()}:**${value ? ` ${value}` : ""}`);
    index = valueIndex;
  }

  return normalized.join("\n");
}

function getSafeHref(href: string): { href: string; internal: boolean } | null {
  const candidate = href.trim();
  if (!candidate || /[\u0000-\u001f\u007f]/.test(candidate) || /^[/\\]{2}/.test(candidate)) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(candidate, relativeUrlBase);
  } catch {
    return null;
  }

  if (url.protocol === "mailto:" || url.protocol === "tel:") {
    return { href: candidate, internal: false };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }

  return {
    href: candidate,
    internal: url.origin === relativeUrlBase,
  };
}

function prepareMarkdown(content: string, streaming: boolean): string {
  let prepared = normalizeSplitLabelValues(content).replace(/<br\s*\/?>/gi, "  \n");
  if (streaming) {
    prepared = prepared
      .replace(/!\[([^\]\n]*)\]\([^)\n]*$/g, "$1")
      .replace(/\[([^\]\n]*)\]\([^)\n]*$/g, "$1")
      .replace(/(\*\*|__)(?![\s\S]*\1)([^\n]*)$/g, "$2");
    const lastLineStart = prepared.lastIndexOf("\n") + 1;
    const lastLine = prepared.slice(lastLineStart);
    if ((lastLine.match(/`/g)?.length ?? 0) % 2 !== 0) {
      prepared = prepared.replace(/`[^`\n]*$/g, "");
    }
  }

  return prepared.replace(/<\/?[A-Za-z][^>]*>/g, (tag) =>
    tag.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  );
}

function renderParagraph({ children }: MarkdownComponentProps) {
  return (
    <Typography.Paragraph className={styles.markdownParagraph}>
      {children}
    </Typography.Paragraph>
  );
}

function renderHeading({ children }: MarkdownComponentProps) {
  return (
    <Typography.Title className={styles.markdownHeading} level={5}>
      {children}
    </Typography.Title>
  );
}

function renderStrong({ children }: MarkdownComponentProps) {
  return <Typography.Text strong>{children}</Typography.Text>;
}

function renderEmphasis({ children }: MarkdownComponentProps) {
  return <Typography.Text italic>{children}</Typography.Text>;
}

function renderDeleted({ children }: MarkdownComponentProps) {
  return <Typography.Text delete>{children}</Typography.Text>;
}

function renderCode({ children }: MarkdownComponentProps) {
  return <Typography.Text code>{children}</Typography.Text>;
}

function renderCodeBlock({ children }: MarkdownComponentProps) {
  return (
    <Flex className={styles.markdownCodeBlock} component="div">
      {children}
    </Flex>
  );
}

function renderLink({ children, href }: MarkdownComponentProps) {
  const safeLink = href ? getSafeHref(href) : null;
  if (!safeLink) {
    return <Typography.Text>{children}</Typography.Text>;
  }

  if (safeLink.internal) {
    return (
      <Link className={styles.markdownLink} href={safeLink.href}>
        {children}
      </Link>
    );
  }

  const protocol = new URL(safeLink.href, relativeUrlBase).protocol;
  const contactLink = protocol === "mailto:" || protocol === "tel:";

  return (
    <Typography.Link
      href={safeLink.href}
      rel={contactLink ? undefined : "noopener noreferrer"}
      target={contactLink ? undefined : "_blank"}
    >
      {children}
    </Typography.Link>
  );
}

function renderImage({ alt }: MarkdownComponentProps) {
  return <Typography.Text>{alt ?? ""}</Typography.Text>;
}

function renderRule() {
  return <Divider className={styles.markdownDivider} />;
}

function renderQuote({ children }: MarkdownComponentProps) {
  return (
    <Alert
      className={styles.markdownQuote}
      description={children}
      showIcon={false}
      type="info"
    />
  );
}

function UnorderedList({ children }: MarkdownComponentProps) {
  const parent = useContext(listContext);
  const value = {
    depth: Math.min(parent.depth + 1, 2),
  };

  return (
    <listContext.Provider value={value}>
      <Flex className={styles.markdownList} component="div" role="list" vertical>
        {children}
      </Flex>
    </listContext.Provider>
  );
}

function OrderedList({ children, start }: MarkdownComponentProps) {
  const parent = useContext(listContext);
  const value = {
    depth: Math.min(parent.depth + 1, 2),
  };
  const markedChildren = Children.map(children, (child, index) => {
    if (!isValidElement<MarkdownComponentProps>(child)) {
      return child;
    }

    return cloneElement(child, { marker: `${(start ?? 1) + index}.` });
  });

  return (
    <listContext.Provider value={value}>
      <Flex className={styles.markdownList} component="div" role="list" vertical>
        {markedChildren}
      </Flex>
    </listContext.Provider>
  );
}

function ListItem({ children, marker }: MarkdownComponentProps) {
  const list = useContext(listContext);

  return (
    <Flex
      align="flex-start"
      className={styles.markdownListItem}
      component="div"
      gap="small"
      role="listitem"
      data-depth={list.depth}
    >
      <Typography.Text className={styles.markdownListMarker}>{marker ?? "•"}</Typography.Text>
      <Flex className={styles.markdownListContent} component="div" vertical>
        {children}
      </Flex>
    </Flex>
  );
}

function getElementChildren(node: ReactNode): ReactElement<{ children?: ReactNode }>[] {
  return Children.toArray(node).filter(
    (child): child is ReactElement<{ children?: ReactNode }> => isValidElement(child),
  );
}

function getTagName(element: ReactElement): string | null {
  return typeof element.type === "string" ? element.type : null;
}

function renderTable({ children }: MarkdownComponentProps) {
  const sections = getElementChildren(children);
  const headerSection = sections.find((section) => getTagName(section) === "thead");
  const bodySection = sections.find((section) => getTagName(section) === "tbody");
  const headerRow = headerSection && getElementChildren(headerSection.props.children)[0];
  const headerCells = headerRow ? getElementChildren(headerRow.props.children) : [];
  const rows = bodySection
    ? getElementChildren(bodySection.props.children).filter(
        (row) => getTagName(row) === "tr",
      )
    : [];

  if (headerCells.length === 0) {
    return null;
  }

  const columns: TableColumnsType<TableRowData> = headerCells.map((cell, index) => ({
    key: `column-${index}`,
    dataIndex: `column-${index}`,
    title: cell.props.children,
    render: (value: ReactNode) => <Typography.Text>{value}</Typography.Text>,
  }));
  const dataSource = rows.map((row, rowIndex) => {
    const data: TableRowData = { key: `row-${rowIndex}` };
    getElementChildren(row.props.children).forEach((cell, cellIndex) => {
      data[`column-${cellIndex}`] = cell.props.children;
    });
    return data;
  });

  return (
    <Flex className={styles.markdownTableWrap} component="div">
      <Table<TableRowData>
        className={styles.markdownTable}
        columns={columns}
        dataSource={dataSource}
        pagination={false}
        rowKey="key"
        scroll={{ x: "max-content" }}
        size="small"
      />
    </Flex>
  );
}

const markdownComponents: Components = {
  a: renderLink,
  blockquote: renderQuote,
  code: renderCode,
  del: renderDeleted,
  em: renderEmphasis,
  h1: renderHeading,
  h2: renderHeading,
  h3: renderHeading,
  h4: renderHeading,
  h5: renderHeading,
  h6: renderHeading,
  hr: renderRule,
  img: renderImage,
  li: ListItem,
  ol: OrderedList,
  p: renderParagraph,
  pre: renderCodeBlock,
  strong: renderStrong,
  table: renderTable,
  ul: UnorderedList,
};

function MarkdownMessage({ content, streaming = false }: MarkdownMessageProps) {
  return (
    <Flex className={styles.formattedMessage} component="div" vertical>
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={(url, key) => (key === "href" ? getSafeHref(url)?.href ?? "" : "")}
      >
        {prepareMarkdown(content, streaming)}
      </ReactMarkdown>
    </Flex>
  );
}

export default memo(MarkdownMessage);
