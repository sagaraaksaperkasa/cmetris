"use client";

import { ConfigProvider, theme } from "antd";
import type { ReactNode } from "react";
import { themeConfig } from "@/theme/themeConfig";

export default function ThemeProvider({ children }: { children: ReactNode }) {
  return <ConfigProvider theme={{ ...themeConfig, algorithm: theme.darkAlgorithm }}>{children}</ConfigProvider>;
}
