import { Suspense } from "react";
import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import Portfolio from "@/components/sections/Portfolio/Portfolio";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import FAQ from "@/components/sections/FAQ";
import Contact from "@/components/sections/Contact";
import ProjectDetailModal from "@/components/sections/Portfolio/ProjectDetailModal";
import JsonLd from "@/components/seo/JsonLd";
import { site } from "@/config/site";
import { homeJsonLd } from "@/lib/seo";

const title = `${site.name}: Desain & Bangun Interior Rumah dan Kantor di ${site.city}`;

export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: new URL("/", site.url).toString() },
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    url: new URL("/", site.url).toString(),
    title,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <Hero />
      <Portfolio />
      <Services />
      <About />
      <FAQ />
      <Contact />
      <Suspense fallback={null}>
        <ProjectDetailModal />
      </Suspense>
    </>
  );
}
