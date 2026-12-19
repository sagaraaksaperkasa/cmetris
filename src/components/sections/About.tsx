import {
  Button,
  CalendarOutlined,
  Card,
  Col,
  Divider,
  Flex,
  Paragraph,
  Row,
  Text,
  Title,
} from "@/components/Antd";
import { site } from "@/config/site";
import { design } from "@/theme/themeConfig";
import styles from "./CompanySections.module.css";

// TODO(bisnis): Confirm client consent and testimonial details before publication.
const testimonials = [
  {
    quote:
      "Diawal desain 3D sampai kitchen set terpasang, hasilnya persis seperti gambar. Tidak ada biaya tak terduga di tengah jalan.",
    name: "Rama Pratama",
    project: "Renovasi Rumah, Kemang",
  },
  {
    quote:
      "Kantor kami selesai dalam 6 minggu sesuai target sebelum tim pindah. Kualitas finishing kayu dan akustiknya sangat rapi.",
    name: "Nadia Kusuma",
    project: "Kantor Studio, SCBD",
  },
  {
    quote:
      "Komunikasi tim sangat mudah dipahami, bahkan untuk kami yang baru pertama kali merenovasi apartemen.",
    name: "Hendrik Wijaya",
    project: "Apartemen 2BR, Senopati",
  },
];

export default function About() {
  return (
    <Flex
      component="section"
      vertical
      gap={design.gapExtraLarge}
      id="tentang"
      aria-labelledby="about-title"
      className={`${styles.section} ${styles.aboutSection}`}
    >
      <Flex vertical gap="large" className={styles.aboutContent}>
        <Flex vertical gap="small" className={styles.intro}>
          <Title
            level={2}
            id="about-title"
            className={`${styles.sectionTitle} ${styles.aboutTitle}`}
          >
            Dipercaya Pemilik Hunian &amp; Bisnis
          </Title>
          <Paragraph className={`${styles.sectionDescription} ${styles.aboutDescription}`}>
            Cerita singkat klien yang telah mewujudkan ruang impiannya bersama {site.name}.
          </Paragraph>
        </Flex>
        <Row
          gutter={[design.gridGutter, design.gridGutter]}
          className={styles.testimonials}
        >
          {testimonials.map((testimonial) => (
            <Col key={testimonial.name} xs={24} sm={12} lg={8}>
              <Card
                className={styles.testimonialCard}
                styles={{ body: { height: "100%", padding: design.gapLarge } }}
              >
                <Flex vertical justify="space-between" className={styles.testimonialBody}>
                  <Paragraph className={styles.testimonialQuote}>
                    “{testimonial.quote}”
                  </Paragraph>
                  <Divider className={styles.testimonialDivider} />
                  <Flex align="center" justify="space-between" gap="small">
                    <Flex vertical className={styles.testimonialAttribution}>
                      <Text strong className={styles.testimonialName}>
                        {testimonial.name}
                      </Text>
                      <Text className={styles.testimonialProject}>{testimonial.project}</Text>
                    </Flex>
                    <Text aria-hidden="true" className={styles.testimonialQuoteMark}>
                      ”
                    </Text>
                  </Flex>
                </Flex>
              </Card>
            </Col>
          ))}
        </Row>
      </Flex>
      <Flex
        align="center"
        justify="space-between"
        gap="large"
        className={styles.aboutCta}
      >
        <Flex vertical gap="small" className={styles.aboutCtaCopy}>
          <Title level={3} className={styles.aboutCtaTitle}>
            Siap Mewujudkan Ruang Impian Anda?
          </Title>
          <Paragraph className={styles.aboutCtaDescription}>
            Jadwalkan sesi konsultasi gratis bersama desainer interior {site.name} untuk
            mendapatkan estimasi biaya dan konsep awal ruangan Anda.
          </Paragraph>
        </Flex>
        <Button
          href={site.consultationHref}
          className={styles.aboutCtaButton}
          icon={<CalendarOutlined aria-hidden="true" />}
        >
          Jadwalkan Konsultasi Gratis
        </Button>
      </Flex>
    </Flex>
  );
}
