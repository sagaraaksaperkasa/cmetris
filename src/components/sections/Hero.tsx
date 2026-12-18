import {
  Button,
  Col,
  Divider,
  Flex,
  Paragraph,
  Row,
  Tag,
  Text,
  Title,
} from "@/components/Antd";
import Image from "next/image";
import { site } from "@/config/site";
import { design } from "@/theme/themeConfig";
import ArrowIcon from "./ArrowIcon";
import styles from "./Hero.module.css";

const statistics = [
  { value: site.statistics.completedProjects, label: "Proyek Selesai" },
  { value: site.statistics.constructionWarranty, label: "Garansi Konstruksi" },
  { value: site.statistics.transparentRab, label: "RAB Transparan" },
];

export default function Hero() {
  return (
    <Flex
      component="section"
      align="center"
      id="beranda"
      aria-labelledby="home-title"
      className={styles.hero}
    >
      <Image
        src="/hero.webp"
        alt="Interior ruang tamu modern bernuansa gelap dengan jendela kaca besar menghadap kota"
        fill
        preload
        fetchPriority="high"
        quality={75}
        sizes="100vw"
        className={styles.backgroundImage}
      />
      <Flex vertical className={styles.container}>
        <Flex vertical className={styles.content}>
          <Tag className={styles.badge}>
            <Text className={styles.dot} />
            INTERIOR DESIGN &amp; BUILD
          </Tag>
          <Title level={1} id="home-title" className={styles.title}>
            Ruang Nyaman,
            <Text className={styles.titleLine}>Presisi Terukur.</Text>
          </Title>
          <Paragraph className={styles.description}>
            Kami merancang dan membangun interior hunian maupun ruang kerja
            dengan perencanaan biaya yang jelas, material pilihan, dan jadwal
            serah terima tepat waktu.
          </Paragraph>
          <Flex className={styles.actions} gap="middle">
            <Button
              type="primary"
              size="large"
              href={site.consultationHref}
              icon={<ArrowIcon />}
              iconPlacement="end"
            >
              Mulai Proyek
            </Button>
            <Button size="large" href={site.homePortfolioHref}>
              Lihat Portofolio
            </Button>
          </Flex>
          <Divider className={styles.divider} />
          <Row
            gutter={[design.gridGutter, design.gridGutter]}
            className={styles.statistics}
          >
            {statistics.map(({ value, label }) => (
              <Col xs={8} key={label}>
                <Flex vertical>
                  <Text className={styles.statValue}>{value}</Text>
                  <Text className={styles.statLabel}>{label}</Text>
                </Flex>
              </Col>
            ))}
          </Row>
        </Flex>
      </Flex>
    </Flex>
  );
}
