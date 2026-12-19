import type { ThemeConfig } from "antd";

export const design = {
  surface: "#0F1315",
  elevated: "#14191C",
  primary: "#C81010",
  primaryHover: "#D61F1F",
  text: "#F4EFE6",
  muted: "#B6C0C6",
  border: "#2A343B",
  secondary: "#14333C",
  headerHeight: "80px", // TODO(design-system): confirm header height.
  headerBackground: "rgba(15, 19, 21, 0.88)", // TODO(design-system): confirm transparency.
  heroBackground: "#0F1315",
  heroOverlay:
    "linear-gradient(90deg, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.72) 48%, rgba(0, 0, 0, 0.58) 100%)",
  heroBackgroundBlur: "4px", // TODO(design-system): confirm background blur strength.
  heroBackgroundScale: "1.04", // TODO(design-system): confirm blur crop scale.
  contentWidth: "1280px",
  heroWidth: "640px", // TODO(design-system): confirm hero content width.
  mobileMargin: "20px",
  pageMargin: "32px",
  sectionSpacing: "96px",
  sectionMediumSpacing: "64px",
  gapSmall: "8px",
  gapMedium: "16px",
  gapLarge: "24px",
  gapExtraLarge: "32px",
  displaySize: "52px",
  displayLine: "60px",
  mobileDisplaySize: "32px",
  mobileDisplayLine: "40px",
  bodySize: "17px",
  bodyLine: "28px",
  labelSize: "12px",
  titleSize: "24px",
  radius: "8px",
  gridGutter: 16,
  headerBlur: "12px", // TODO(design-system): confirm the header blur.
  logoWidth: "180px",
  mobileLogoWidth: "160px",
  menuUnderlineOffset: "6px", // 4px label gap plus the 2px underline thickness.
  cardSurface: "#1A2126",
  cardSurfaceHover: "#222B31",
  portfolioCardRadius: "12px",
  portfolioImageRatio: "4 / 3",
  portfolioGutter: 24,
  portfolioFilterPaddingInline: "16px", // TODO(design-system): confirm filter button padding.
  portfolioHeadingSize: "36px",
  portfolioHeadingLine: "44px",
  portfolioHeadingMobileSize: "28px",
  portfolioHeadingMobileLine: "36px",
  portfolioCardTitleSize: "20px",
  portfolioCardTitleLine: "28px",
  portfolioCardTitleMobileSize: "16px",
  portfolioBodySize: "15px",
  portfolioBodyLine: "24px",
  portfolioMetaSize: "13px",
  portfolioMetaLine: "20px",
  portfolioMotion: "180ms",
  portfolioImageScale: "1.03",
  focusOutlineWidth: "2px",
  focusOutlineOffset: "4px",
  modalWidth: "660px", // TODO(design-system): confirm the project detail modal width.
  modalRadius: "16px",
  modalImageRatio: "16 / 9", // TODO(design-system): confirm the project detail image ratio.
  modalMask: "rgba(15, 19, 21, 0.78)", // TODO(design-system): confirm the modal overlay.
  modalBackdropBlur: "4px", // TODO(design-system): confirm the modal backdrop blur.
  modalBorderWidth: "1px",
  modalMotionDuration: "240ms",
  modalReducedMotionDuration: "0ms",
  modalTitleSize: "24px",
  modalTitleLine: "32px",
  modalDescriptionSize: "17px",
  modalDescriptionLine: "28px",
  modalImageSizes: "(min-width: 768px) 660px, 100vw", // TODO(design-system): confirm the modal image sizes.
  labelLetterSpacing: "0.4px",
  fullRadius: "9999px",
  processStepMarkerSize: "36px", // TODO(design-system): confirm process step marker size.
  processStepDescriptionSize: "14px", // TODO(design-system): confirm process step description size.
  testimonialQuoteSize: "10px", // TODO(design-system): confirm testimonial quote size.
  testimonialQuoteLine: "14px", // TODO(design-system): confirm testimonial quote line-height.
  footerLogoWidth: "120px", // TODO(design-system): confirm footer wordmark width.
  footerTextSize: "8px", // TODO(design-system): confirm footer text size.
  footerTextLine: "12px", // TODO(design-system): confirm footer text line-height.
  footerHeight: "80px", // TODO(design-system): confirm footer height.
  contactIconSize: "40px", // TODO(design-system): confirm contact icon box size.
  chatPanelWidth: "380px", // TODO(design-system): confirm assistant panel width.
  chatPanelHeight: "640px", // TODO(design-system): confirm assistant panel height.
  chatPanelMaxHeight: "70vh", // Fallback for browsers without dynamic viewport units.
  chatTabletPanelWidth: "440px", // TODO(design-system): confirm tablet assistant width.
  chatLauncherOffset: "24px", // TODO(design-system): confirm launcher offset.
  chatLauncherSize: "48px", // Ant Design FloatButton default control size.
  chatPanelRadius: "16px",
  chatPanelShadow: "0 16px 48px rgba(0, 0, 0, 0.32)", // TODO(design-system): confirm assistant shadow.
  chatControlSize: "44px",
  chatMessageSize: "14px", // TODO(design-system): confirm chat message typography.
  chatMessageLine: "20px", // TODO(design-system): confirm chat message line-height.
  inputFontSize: "16px",
};

const inputFontSize = Number.parseFloat(design.inputFontSize);

export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: design.primary,
    colorBgBase: design.surface,
    colorBgContainer: design.elevated,
    colorTextBase: design.text,
    colorTextSecondary: design.muted,
    colorBorder: design.border,
    borderRadius: 8,
    fontFamily: "var(--font-instrument-sans), sans-serif",
  },
  components: {
    Button: { primaryColor: design.text, colorPrimaryHover: design.primaryHover, controlHeightLG: 48 },
    Input: {
      inputFontSize,
      inputFontSizeLG: inputFontSize,
      inputFontSizeSM: inputFontSize,
    },
    InputNumber: {
      inputFontSize,
      inputFontSizeLG: inputFontSize,
      inputFontSizeSM: inputFontSize,
    },
    Select: {
      fontSize: inputFontSize,
      fontSizeLG: inputFontSize,
      fontSizeSM: inputFontSize,
    },
    Menu: {
      itemBg: "transparent",
      horizontalItemSelectedColor: design.text,
      itemSelectedColor: design.primary,
      activeBarHeight: 2,
    },
    Layout: { headerBg: "transparent", bodyBg: design.surface },
    Modal: {
      contentBg: design.elevated,
      headerBg: design.elevated,
      titleColor: design.text,
      titleFontSize: design.modalTitleSize,
      titleLineHeight: design.modalTitleLine,
    },
    Typography: { titleMarginTop: 0 },
  },
};
