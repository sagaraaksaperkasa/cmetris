import type { Metadata, Viewport } from "next";
import { Alata, Instrument_Sans } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import type { CSSProperties, ReactNode } from "react";
import { LayoutContent, PageLayout } from "@/components/Antd";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ThemeProvider from "@/components/layout/ThemeProvider";
import ChatLauncher from "@/components/chatbot/ChatLauncher";
import ChatbotErrorBoundary from "@/components/chatbot/ChatbotErrorBoundary";
import { siteMetadata } from "@/lib/seo";
import { design } from "@/theme/themeConfig";
import "./globals.css";

const alata = Alata({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-alata" });
const instrument = Instrument_Sans({ subsets: ["latin"], display: "swap", variable: "--font-instrument-sans" });

export const metadata: Metadata = siteMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const cssVariables = Object.fromEntries(
  Object.entries(design).map(([key, value]) => [`--design-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value]),
) as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${alata.variable} ${instrument.variable}`}>
      <body style={cssVariables}>
        <AntdRegistry>
          <ThemeProvider>
            <PageLayout>
              <Header />
              <LayoutContent>{children}</LayoutContent>
              <Footer />
            </PageLayout>
            <ChatbotErrorBoundary>
              <ChatLauncher />
            </ChatbotErrorBoundary>
          </ThemeProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
