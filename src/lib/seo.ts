import type { Metadata } from "next";
import type { PortfolioProject } from "@/data/portfolio";
import { site } from "@/config/site";
import { toInternationalPhoneDigits } from "@/lib/phone";
import { faqEntries } from "@/data/faq";
import { portfolioProjects } from "@/data/portfolio";
import { isIndexableEnvironment } from "@/config/environment";

export function siteMetadata(): Metadata {
  const isIndexable = isIndexableEnvironment();
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

  return {
    metadataBase: new URL(site.url),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: site.description,
    alternates: { canonical: new URL("/", site.url).toString() },
    icons: {
      icon: "/icon.png",
      shortcut: "/icon.png",
      apple: "/apple-icon.png",
    },
    manifest: "/manifest.webmanifest",
    other: { "format-detection": "telephone=no" },
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      title: site.name,
      description: site.description,
      url: new URL("/", site.url).toString(),
      // TODO: Add public/og/cmetris-og.jpg at 1200x630 once approved brand artwork is available.
    },
    twitter: { card: "summary_large_image", title: site.name, description: site.description },
    robots: { index: isIndexable, follow: isIndexable },
    ...(googleVerification || bingVerification
      ? {
          verification: {
            ...(googleVerification ? { google: googleVerification } : {}),
            ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
          },
        }
      : {}),
  };
}

const siteOrigin = new URL(site.url).origin;
const organizationId = `${siteOrigin}/#organization`;
const websiteId = `${siteOrigin}/#website`;

export function homeJsonLd(projects: readonly PortfolioProject[] = portfolioProjects): object {
  const phone = `+${toInternationalPhoneDigits(site.contact.phone)}`;
  const coordinates = [Number(site.geo.latitude), Number(site.geo.longitude)];
  const hasGeo = coordinates.every(Number.isFinite);
  const organization: Record<string, unknown> = {
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": organizationId,
    name: site.name,
    alternateName: site.alternateNames,
    url: siteOrigin,
    description: site.description,
    slogan: site.slogan,
    logo: {
      "@type": "ImageObject",
      "@id": `${siteOrigin}/#logo`,
      url: site.logo,
      contentUrl: site.logo,
    },
    image: { "@id": `${siteOrigin}/#logo` },
    telephone: phone,
    email: site.contact.email,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: phone,
      email: site.contact.email,
      contactType: "customer service",
      availableLanguage: ["Indonesian"],
    },
    knowsAbout: ["Desain interior", "Kitchen set", "Desain dan bangun", "RAB"],
  };

  if (site.legalName !== "TODO") organization.legalName = site.legalName;
  if (site.foundingDate !== "TODO") organization.foundingDate = site.foundingDate;
  if (site.contact.addressVerified) {
    organization.address = {
      "@type": "PostalAddress",
      streetAddress: site.contact.streetAddress,
      addressLocality: site.contact.addressLocality,
      addressRegion: site.contact.addressRegion,
      postalCode: site.contact.postalCode,
      addressCountry: site.contact.addressCountry,
    };
  }
  if (site.contact.openingHours.verified) {
    organization.openingHoursSpecification = {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: site.contact.openingHours.daysOfWeek.map(
        (day) => `https://schema.org/${day}`,
      ),
      opens: site.contact.openingHours.opens,
      closes: site.contact.openingHours.closes,
    };
  }
  if (site.areaServed.length > 0) {
    organization.areaServed = site.areaServed.map((name) => ({
      "@type": "City",
      name,
    }));
  }
  if (site.sameAs.length > 0) organization.sameAs = site.sameAs;
  if (hasGeo) {
    organization.geo = {
      "@type": "GeoCoordinates",
      latitude: coordinates[0],
      longitude: coordinates[1],
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: site.name,
        alternateName: site.alternateNames,
        url: siteOrigin,
        inLanguage: site.language,
        publisher: { "@id": organizationId },
      },
      {
        "@type": "WebPage",
        "@id": `${siteOrigin}/#webpage`,
        url: siteOrigin,
        name: `C.METRIS: Desain & Bangun Interior Rumah dan Kantor di ${site.city}`,
        description: site.description,
        inLanguage: site.language,
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        mainEntity: { "@id": organizationId },
      },
      {
        "@type": "ItemList",
        "@id": `${siteOrigin}/#portfolio`,
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            "@id": `${siteOrigin}/#project-${project.slug}`,
            name: project.title,
            description: project.detail.fullDescription,
            material: project.detail.mainMaterials,
            image: new URL(project.image.src, siteOrigin).toString(),
            contentLocation: {
              "@type": "Place",
              address: {
                "@type": "PostalAddress",
                addressLocality: project.location,
              },
            },
            creator: { "@id": organizationId },
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${siteOrigin}/#faq`,
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        mainEntity: faqEntries.map((entry) => ({
          "@type": "Question",
          name: entry.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: entry.answer,
          },
        })),
      },
    ],
  };
}
