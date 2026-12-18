import { ArrowRightOutlined } from "@ant-design/icons";
import { Card, Flex, Paragraph, Tag, Text, Title } from "@/components/Antd";
import Image from "next/image";
import Link from "next/link";
import type { PortfolioProject } from "@/data/portfolio";
import { formatProjectMeta } from "@/data/portfolio";
import { portfolioModalOriginStorageKey } from "./portfolioModalNavigation";
import styles from "./Portfolio.module.css";

type PortfolioCardProps = {
  project: PortfolioProject;
};

export default function PortfolioCard({ project }: PortfolioCardProps) {
  return (
    <Link
      href={`?proyek=${encodeURIComponent(project.slug)}`}
      scroll={false}
      className={styles.cardLink}
      data-project-slug={project.slug}
      onClick={(event) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          window.sessionStorage.setItem(portfolioModalOriginStorageKey, project.slug);
        }
      }}
    >
      <Card
        className={styles.projectCard}
        cover={
          <Flex className={styles.imageWrap}>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className={styles.projectImage}
            />
          </Flex>
        }
      >
        <Flex vertical gap="small">
          <Flex align="center" justify="space-between" gap="small" className={styles.cardHeading}>
            <Title level={3} className={styles.cardTitle}>
              {project.title}
            </Title>
            <Tag className={styles.categoryTag}>{project.category}</Tag>
          </Flex>
          <Paragraph className={styles.cardDescription}>{project.description}</Paragraph>
          <Flex align="center" justify="space-between" gap="small" className={styles.cardMeta}>
            <Text type="secondary">{formatProjectMeta(project)}</Text>
            <Flex align="center" gap="small" className={styles.detail}>
              <Text className={styles.detailLabel}>Detail</Text>
              <ArrowRightOutlined aria-hidden="true" className={styles.detailArrow} />
            </Flex>
          </Flex>
        </Flex>
      </Card>
    </Link>
  );
}
