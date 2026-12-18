import { Flex, Paragraph, Title } from "@/components/Antd";
import { faqEntries } from "@/data/faq";
import { design } from "@/theme/themeConfig";
import styles from "./CompanySections.module.css";

export default function FAQ() {
  return (
    <Flex
      component="section"
      vertical
      gap={design.gapExtraLarge}
      id="faq"
      aria-labelledby="faq-title"
      className={`${styles.section} ${styles.faqSection}`}
    >
      <Flex vertical gap="small" className={styles.intro}>
        <Title level={2} id="faq-title" className={styles.sectionTitle}>
          Pertanyaan yang Sering Diajukan
        </Title>
        <Paragraph className={styles.sectionDescription}>
          Jawaban ringkas seputar layanan, biaya, garansi, dan proses konsultasi C.METRIS.
        </Paragraph>
      </Flex>
      <Flex vertical className={styles.faqList}>
        {faqEntries.map((entry) => (
          <Flex
            key={entry.question}
            vertical
            gap="small"
            className={styles.faqItem}
          >
            <Title level={3} className={styles.faqQuestion}>
              {entry.question}
            </Title>
            <Paragraph className={styles.faqAnswer}>{entry.answer}</Paragraph>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
}
