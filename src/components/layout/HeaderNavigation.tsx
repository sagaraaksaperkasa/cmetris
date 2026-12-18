"use client";

import { MenuOutlined } from "@ant-design/icons";
import { Button, Drawer, Flex, Menu } from "antd";
import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/config/site";
import { design } from "@/theme/themeConfig";
import styles from "./Header.module.css";

export default function HeaderNavigation() {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>(site.navigation[0].href);
  useEffect(() => {
    const sections = site.navigation.flatMap(({ href }) => {
      const id = href.split("#")[1];
      const element = id ? document.getElementById(id) : null;
      return element ? [{ href, element }] : [];
    });
    let animationFrame = 0;

    const updateActiveSection = () => {
      if (animationFrame) {
        return;
      }

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        const lastSection = sections[sections.length - 1];
        const atPageEnd =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 1;
        const activeSection = atPageEnd
          ? lastSection
          : ([...sections]
              .reverse()
              .find(
                ({ element }) =>
                  element.getBoundingClientRect().top <=
                  Number.parseFloat(design.headerHeight) +
                    Number.parseFloat(design.gapLarge),
              ) ?? sections[0]);

        if (activeSection) {
          setActiveHref(activeSection.href);
        }
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, []);
  const items = site.navigation.map(({ href, label }) => ({
    key: href,
    label: (
      <Link
        href={href}
        onClick={() => {
          setActiveHref(href);
          setOpen(false);
        }}
      >
        {label}
      </Link>
    ),
  }));

  return (
    <>
      <Flex
        component="nav"
        aria-label="Navigasi utama"
        className={styles.desktopNav}
      >
        <Menu
          mode="horizontal"
          selectedKeys={[activeHref]}
          items={items}
          className={styles.menu}
        />
      </Flex>
      <Button
        type="primary"
        href={site.consultationHref}
        className={styles.desktopCta}
      >
        Konsultasi Gratis
      </Button>
      <Button
        className={styles.mobileToggle}
        icon={<MenuOutlined />}
        aria-label="Buka menu navigasi"
        onClick={() => setOpen(true)}
      />
      <Drawer title="Navigasi" open={open} onClose={() => setOpen(false)}>
        <Flex
          vertical
          gap="large"
          component="nav"
          aria-label="Navigasi seluler"
        >
          <Menu mode="inline" selectedKeys={[activeHref]} items={items} />
          <Button type="primary" href={site.consultationHref}>
            Konsultasi Gratis
          </Button>
        </Flex>
      </Drawer>
    </>
  );
}
