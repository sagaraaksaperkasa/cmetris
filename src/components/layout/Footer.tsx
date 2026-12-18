import { EnvironmentOutlined, Flex, LayoutFooter, MailOutlined, Text } from "@/components/Antd";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <LayoutFooter className={styles.footer}>
      <Flex align="center" justify="space-between" className={styles.inner}>
        <Flex vertical gap="small" className={styles.brandContact}>
          <Link href="/" className={styles.logo} aria-label={`${site.name} - Beranda`}>
            <Image
              src="/logo.webp"
              alt={`${site.name} — ${site.tagline}`}
              width={1600}
              height={371}
              sizes="120px"
              className={styles.logoImage}
            />
          </Link>
          <Flex align="center" wrap gap="small" className={styles.contactDetails}>
            <EnvironmentOutlined aria-hidden="true" className={styles.contactIcon} />
            <Text className={styles.contactText}>{site.contact.address}</Text>
            <Text aria-hidden="true" className={styles.separator}>
              ·
            </Text>
            <MailOutlined aria-hidden="true" className={styles.contactIcon} />
            <Link href={`mailto:${site.contact.email}`} className={styles.email}>
              {site.contact.email}
            </Link>
          </Flex>
        </Flex>
        <Text className={styles.copyright}>
          © {new Date().getFullYear()} {site.name} {site.tagline}. Hak Cipta Dilindungi.
        </Text>
      </Flex>
    </LayoutFooter>
  );
}
