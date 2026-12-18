import { Flex, Paragraph, Title } from "@/components/Antd";
import { portfolioProjects } from "@/data/portfolio";
import PortfolioGrid from "./PortfolioGrid";
import styles from "./Portfolio.module.css";

export default function Portfolio() {
  const intro = (
    <Flex vertical gap="small" className={styles.intro}>
      <Title level={2} id="portfolio-title" className={styles.sectionTitle}>
        Portofolio Proyek Pilihan
      </Title>
      <Paragraph className={styles.sectionDescription}>
        Jelajahi hasil pengerjaan desain dan konstruksi interior kami di berbagai kategori ruangan.
      </Paragraph>
    </Flex>
  );

  return (
    <Flex
      component="section"
      vertical
      id="portofolio"
      aria-labelledby="portfolio-title"
      className={styles.section}
    >
      <PortfolioGrid projects={portfolioProjects} intro={intro} />
    </Flex>
  );
}
