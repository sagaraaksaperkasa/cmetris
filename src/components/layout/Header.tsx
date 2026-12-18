import { Flex, LayoutHeader } from "@/components/Antd";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import HeaderNavigation from "./HeaderNavigation";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <LayoutHeader className={styles.header}>
      <Flex align="center" justify="space-between" className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label={`${site.name} - Beranda`}>
          <Image
            src="/logo.webp"
            alt={`${site.name} — ${site.tagline}`}
            width={1600}
            height={371}
            priority
            sizes="(max-width: 575px) 160px, 180px"
            className={styles.logoImage}
          />
        </Link>
        <HeaderNavigation />
      </Flex>
    </LayoutHeader>
  );
}
