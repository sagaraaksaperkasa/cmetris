import {
  Card,
  Col,
  CompassOutlined,
  Flex,
  Paragraph,
  Row,
  TableOutlined,
  Tag,
  Text,
  Title,
  ToolOutlined,
} from "@/components/Antd";
import { site } from "@/config/site";
import { design } from "@/theme/themeConfig";
import styles from "./CompanySections.module.css";

const serviceIcons = [
  <CompassOutlined aria-hidden="true" key="design" />,
  <ToolOutlined aria-hidden="true" key="build" />,
  <TableOutlined aria-hidden="true" key="furniture" />,
];

const processSteps = [
  {
    title: "Konsultasi",
    description:
      "Diskusi kebutuhan ruang, preferensi gaya, survei lokasi, dan estimasi anggaran awal.",
  },
  {
    title: "Desain 3D",
    description:
      "Penyusunan denah, gambar kerja, pemilihan material, serta visualisasi 3D realistis.",
  },
  {
    title: "Produksi",
    description:
      "Pembuatan furnitur custom di workshop kami dan persiapan pekerjaan sipil dengan kontrol mutu.",
  },
  {
    title: "Instalasi",
    description:
      "Pemasangan di lokasi, pembersihan menyeluruh, dan serah terima lengkap dengan garansi.",
  },
];

export default function Services() {
  return (
    <Flex
      component="section"
      vertical
      gap="large"
      id="layanan"
      aria-labelledby="services-title"
      className={styles.servicesSection}
    >
      <Flex vertical gap="large" className={styles.servicesContent}>
        <Flex vertical gap="small" className={styles.intro}>
          <Title
            level={2}
            id="services-title"
            className={`${styles.sectionTitle} ${styles.servicesTitle}`}
          >
            Layanan Terpadu Satu Atap
          </Title>
          <Paragraph className={styles.sectionDescription}>
            Tidak perlu berkoordinasi dengan banyak vendor. Semua tahapan ditangani satu tim
            berpengalaman.
          </Paragraph>
        </Flex>
        <Row gutter={[design.gridGutter, design.gridGutter]} className={styles.cards}>
          {site.services.map((service, index) => (
            <Col key={service.title} xs={24} sm={12} lg={8}>
              <Card
                className={styles.serviceCard}
                styles={{ body: { padding: design.gapMedium } }}
              >
                <Flex vertical gap="small">
                  <Flex
                    align="center"
                    justify="center"
                    className={styles.serviceIcon}
                    aria-hidden="true"
                  >
                    {serviceIcons[index]}
                  </Flex>
                  <Title level={3} className={styles.serviceTitle}>
                    {service.title}
                  </Title>
                  <Text className={styles.serviceSubtitle}>{service.subtitle}</Text>
                  <Paragraph className={styles.serviceDescription}>
                    {service.description}
                  </Paragraph>
                </Flex>
              </Card>
            </Col>
          ))}
        </Row>
      </Flex>
      <Flex
        component="section"
        vertical
        gap={design.gapExtraLarge}
        id="proses"
        aria-labelledby="process-title"
        className={styles.processPanel}
      >
        <Flex
          align="flex-start"
          justify="space-between"
          gap="middle"
          className={styles.processHeader}
        >
          <Flex vertical gap="small" className={styles.processIntro}>
            <Title level={2} id="process-title" className={styles.processTitle}>
              4 Langkah Mudah Memulai Proyek
            </Title>
            <Paragraph className={styles.processDescription}>
              Alur kerja terstruktur dari diskusi awal hingga ruang siap huni.
            </Paragraph>
          </Flex>
          <Tag className={styles.timelineTag}>Estimasi sesuai lingkup proyek</Tag>
        </Flex>
        <Row
          gutter={[design.portfolioGutter, design.portfolioGutter]}
          className={styles.processSteps}
        >
          {processSteps.map((step, index) => (
            <Col key={step.title} xs={24} sm={12} xl={6}>
              <Flex vertical gap="small" className={styles.processStep}>
                <Flex align="center" className={styles.stepTrack}>
                  <Flex
                    align="center"
                    justify="center"
                    aria-hidden="true"
                    className={`${styles.stepMarker} ${
                      index === 0
                        ? styles.activeStep
                        : index === 1
                          ? styles.nextStep
                          : ""
                    }`}
                  >
                    {index + 1}
                  </Flex>
                  {index < processSteps.length - 1 ? (
                    <Text
                      aria-hidden="true"
                      className={`${styles.stepConnector} ${
                        index === 0 ? styles.completeConnector : ""
                      }`}
                    >
                      {" "}
                    </Text>
                  ) : null}
                </Flex>
                <Title level={3} className={styles.stepTitle}>
                  {step.title}
                </Title>
                <Paragraph className={styles.stepDescription}>
                  {step.description}
                </Paragraph>
              </Flex>
            </Col>
          ))}
        </Row>
      </Flex>
    </Flex>
  );
}
