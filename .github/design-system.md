---
name: "C.METRIS — Dark Architectural"
description: "Modern minimalist dark-mode design system for C.METRIS Interior Design & Build, pairing obsidian surfaces with warm cream typography and bold architectural crimson accents."
---

## Overview

C.METRIS — Interior Design & Build embodies precision, warmth, and architectural clarity. The interface uses a dark minimalist aesthetic with generous whitespace so prospective residential and commercial clients can effortlessly scan project portfolios, understand the four-step design-and-build workflow, and start a consultation. Designed for seamless implementation with Next.js and Ant Design (`ConfigProvider` dark algorithm).

## Colors

The palette anchors on deep obsidian and dark slate surfaces (`#0F1315`–`#1A2126`) paired with warm cream typography (`#F4EFE6`) to prevent harsh glare, while reserving bold C.METRIS crimson (`#C81010` / `#D61F1F`) for primary CTAs and active highlights, supported by subtle deep slate-teal (`#14333C`) accents.

- **Surface & Elevated Containers:** Deep charcoal (`#0F1315`, `#14191C`) and dark slate (`#1A2126`) create calm depth without heavy drop shadows.
- **Primary Crimson:** Direct brand color from the C.METRIS mark (`#C81010`, hover `#D61F1F`), used strictly for primary actions, active step indicators, and high-priority badges.
- **Deep Slate-Teal:** Subtle architectural accent (`#14333C`) for secondary tags, process highlights, and AI assistant surfaces.
- **Typography & Borders:** Warm cream (`#F4EFE6`) for primary headings and body, muted cool gray (`#B6C0C6`) for supporting copy, and thin dark slate borders (`#2A343B`) to define card edges.

```yaml
colors:
  surface: "#0F1315"
  surface-elevated: "#14191C"
  surface-card: "#1A2126"
  surface-card-hover: "#222B31"
  on-surface: "#F4EFE6"
  on-surface-muted: "#B6C0C6"
  primary: "#C81010"
  primary-hover: "#D61F1F"
  on-primary: "#F4EFE6"
  secondary: "#14333C"
  secondary-tint: "#1C4652"
  on-secondary: "#F4EFE6"
  outline: "#2A343B"
  outline-subtle: "#20282E"
  accent-cream: "#F4EFE6"
  on-accent-cream: "#0F1315"
  success: "#2E8B57"
  on-success: "#100F0F"
  warning: "#D97706"
  on-warning: "#0F1315"
  error: "#D61F1F"
  on-error: "#F4EFE7"
```

## Typography

A high-contrast geometric-and-neogrotesque pairing: **Alata** delivers crisp architectural authority for display headlines and section titles, **Instrument Sans** ensures clean readability for Indonesian body copy and Ant Design UI controls, and **Spline Sans Mono** handles project dimensions, timelines, and technical labels.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 52px
    fontWeight: 400
    lineHeight: 60px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

The desktop landing page uses a **Fixed-Max-Width Grid** (`1280px` container, 12 columns) with generous vertical section spacing (`80px`–`96px`) and an `8px` base spacing grid. Cards and grid tracks use consistent `24px` gutters, while mobile viewports collapse smoothly to a single-column fluid grid with `20px` horizontal margins.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-md: 64px
  section-lg: 96px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** (`#0F1315` → `#14191C` → `#1A2126`) combined with **crisp 1px dark slate outlines** (`#2A343B`). Avoid heavy drop shadows on static cards; reserve subtle ambient elevation exclusively for the sticky navbar, the floating Groq AI chat pop-up window, and the FloatButton.

## Shapes

Architectural precision with approachable warmth: buttons, tags, and input fields use a crisp `8px` radius, portfolio and service cards use `12px`, and the floating AI chat window uses `16px`. Pills and circular avatars use `9999px`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are restrained, crisp, and purposeful—never flashy. Hovering portfolio cards subtly shifts the border and surface tone within `180ms`, while the Groq AI chat pop-up enters with a smooth deceleration curve.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, confident, transparent, and easy to understand in Indonesian—free of overly technical jargon so homeowners and business owners immediately grasp how C.METRIS works.
- **Capitalisation:** Sentence case for body copy and descriptions; Title Case for navigation items, section titles, and category tags (`Ruang Tamu`, `Dapur`, `Kamar Tidur`, `Kantor`).
- **Action Labels:** Clear, outcome-oriented verbs (`Konsultasi Gratis`, `Lihat Portofolio`, `Mulai Proyek`, `Tanya AI Interior`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
