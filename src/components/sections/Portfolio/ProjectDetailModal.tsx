"use client";

import { CloseOutlined } from "@ant-design/icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Button, Col, Divider, Flex, Modal, Row, Tag, Text, Title, Paragraph } from "@/components/Antd";
import { formatProjectMeta, portfolioProjects } from "@/data/portfolio";
import { design } from "@/theme/themeConfig";
import { site } from "@/config/site";
import { portfolioModalOriginStorageKey } from "./portfolioModalNavigation";
import styles from "./ProjectDetailModal.module.css";

const detailTitleId = "project-detail-title";
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

export default function ProjectDetailModal() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get("proyek");
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot,
  );
  const observedSlugRef = useRef<string | null>(null);
  const openedFromCardRef = useRef(false);
  const returnFocusSlugRef = useRef<string | null>(null);
  const project = hasHydrated ? portfolioProjects.find((item) => item.slug === slug) : undefined;

  useEffect(() => {
    if (!slug) {
      observedSlugRef.current = null;
      openedFromCardRef.current = false;
      return;
    }

    if (observedSlugRef.current === slug) {
      return;
    }

    observedSlugRef.current = slug;
    const openerSlug = window.sessionStorage.getItem(portfolioModalOriginStorageKey);
    window.sessionStorage.removeItem(portfolioModalOriginStorageKey);
    openedFromCardRef.current = openerSlug === slug && project !== undefined;
    returnFocusSlugRef.current = openedFromCardRef.current ? slug : null;
  }, [project, slug]);

  useEffect(() => {
    if (!slug || !returnFocusSlugRef.current) {
      return;
    }

    const restoreFocusAfterHistoryNavigation = () => {
      const returnSlug = returnFocusSlugRef.current;
      if (!returnSlug) {
        return;
      }

      window.setTimeout(() => {
        document.querySelector<HTMLElement>(`[data-project-slug="${returnSlug}"]`)?.focus();
        returnFocusSlugRef.current = null;
      }, Number.parseFloat(design.modalMotionDuration));
    };

    window.addEventListener("popstate", restoreFocusAfterHistoryNavigation);
    return () => window.removeEventListener("popstate", restoreFocusAfterHistoryNavigation);
  }, [slug]);

  const closeModal = () => {
    if (openedFromCardRef.current) {
      router.back();
      return;
    }

    router.replace(pathname, { scroll: false });
  };

  const restoreFocus = () => {
    const returnSlug = returnFocusSlugRef.current;
    if (!returnSlug) {
      return;
    }

    document.querySelector<HTMLElement>(`[data-project-slug="${returnSlug}"]`)?.focus();
    returnFocusSlugRef.current = null;
  };

  const info = project
    ? [
        { label: "MATERIAL UTAMA", value: project.detail.mainMaterials },
        { label: "DURASI", value: project.detail.duration },
        { label: "LINGKUP", value: project.detail.scope },
      ].filter((item) => item.value !== "TODO")
    : [];
  const description =
    project?.detail.fullDescription === "TODO" ? project.description : project?.detail.fullDescription;
  const consultationHref = project ? site.consultationHref : undefined;

  return (
    <Modal
      open={project !== undefined}
      title={
        project ? (
          <Text className={styles.accessibleTitle}>Detail proyek {project.title}</Text>
        ) : null
      }
      footer={null}
      centered
      width={`min(var(--design-modal-width), calc(100vw - var(--design-page-margin)))`}
      closable={false}
      keyboard
      mask={{ closable: true }}
      scrollLock
      destroyOnHidden
      focusable={{ trap: true, focusTriggerAfterClose: false }}
      rootClassName={styles.modalRoot}
      classNames={{ header: styles.accessibleHeader }}
      styles={{
        mask: {
          background: design.modalMask,
          backdropFilter: `blur(${design.modalBackdropBlur})`,
        },
        container: {
          display: "flex",
          flexDirection: "column",
          maxHeight: `calc(100dvh - var(--design-page-margin) - var(--design-page-margin))`,
          overflow: "hidden",
          border: `${design.modalBorderWidth} solid ${design.border}`,
          borderRadius: design.modalRadius,
          background: design.elevated,
        },
        body: {
          maxHeight: `calc(100dvh - var(--design-page-margin) - var(--design-page-margin))`,
          overflowY: "auto",
          overscrollBehavior: "contain",
          padding: 0,
        },
      }}
      afterOpenChange={(open) => {
        if (!open) {
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(restoreFocus);
          });
        }
      }}
      onCancel={closeModal}
    >
      {project && description ? (
        <Flex vertical className={styles.modalContent}>
          <Flex className={styles.imageWrap}>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              sizes={design.modalImageSizes}
              className={styles.projectImage}
            />
            <Button
              shape="circle"
              icon={<CloseOutlined aria-hidden="true" />}
              aria-label="Tutup detail proyek"
              className={styles.closeButton}
              onClick={closeModal}
            />
          </Flex>
          <Flex vertical className={styles.content}>
            <Flex className={styles.titleRow}>
              <Title level={2} id={detailTitleId} className={styles.projectTitle}>
                {project.title}
              </Title>
              <Tag className={styles.categoryTag}>{project.category}</Tag>
            </Flex>
            <Text type="secondary" className={styles.projectMeta}>
              {formatProjectMeta(project)}
            </Text>
            <Paragraph className={styles.fullDescription}>{description}</Paragraph>
            {info.length > 0 ? (
              <Row gutter={[design.gridGutter, design.gridGutter]} className={styles.infoPanel}>
                {info.map((item) => (
                  <Col key={item.label} xs={24} md={8} className={styles.infoColumn}>
                    <Flex vertical gap="small">
                      <Text className={styles.infoLabel}>{item.label}</Text>
                      <Text className={styles.infoValue}>{item.value}</Text>
                    </Flex>
                  </Col>
                ))}
              </Row>
            ) : null}
            <Divider className={styles.divider} />
            <Flex className={styles.footer}>
              <Button onClick={closeModal}>Tutup</Button>
              <Button
                type="primary"
                href={consultationHref}
              >
                Konsultasi Proyek Serupa
              </Button>
            </Flex>
          </Flex>
        </Flex>
      ) : null}
    </Modal>
  );
}
