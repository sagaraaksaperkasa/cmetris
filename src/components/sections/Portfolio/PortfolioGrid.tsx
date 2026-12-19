"use client";

import { Grid } from "antd";
import { Button, Col, Empty, Flex, Row } from "@/components/Antd";
import type { ReactNode } from "react";
import { useState } from "react";
import type { PortfolioCategory, PortfolioProject } from "@/data/portfolio";
import { design } from "@/theme/themeConfig";
import PortfolioCard from "./PortfolioCard";
import styles from "./Portfolio.module.css";

type PortfolioGridProps = {
  projects: PortfolioProject[];
  intro: ReactNode;
};

type PortfolioFilter = "Semua" | PortfolioCategory;

export default function PortfolioGrid({ projects, intro }: PortfolioGridProps) {
  const screens = Grid.useBreakpoint();
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>("Semua");
  const categories: PortfolioFilter[] = [
    "Semua",
    ...new Set(projects.map((project) => project.category)),
  ];
  const visibleProjects =
    activeFilter === "Semua"
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <Flex vertical gap="large" className={styles.gridRoot}>
      <Flex
        className={styles.sectionHeader}
        align="flex-end"
        justify="space-between"
      >
        {intro}
        <Flex
          wrap="wrap"
          gap="small"
          role="group"
          aria-label="Filter kategori proyek"
          className={styles.filters}
        >
          {categories.map((category) => (
            <Button
              key={category}
              type={activeFilter === category ? "primary" : "default"}
              aria-pressed={activeFilter === category}
              onClick={() => setActiveFilter(category)}
            >
              {category}
            </Button>
          ))}
        </Flex>
      </Flex>
      <Row
        gutter={[
          screens.md ? design.portfolioGutter : 0,
          design.portfolioGutter,
        ]}
        aria-live="polite"
        className={styles.cards}
      >
        {visibleProjects.length > 0 ? (
          visibleProjects.map((project) => (
            <Col xs={24} md={12} key={project.slug}>
              <PortfolioCard project={project} />
            </Col>
          ))
        ) : (
          <Col span={24}>
            <Empty description="Belum ada proyek dalam kategori ini." />
          </Col>
        )}
      </Row>
    </Flex>
  );
}
