const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const streetAddress = "Jl. Kemang Raya No. 42";
const addressLocality = "Jakarta Selatan";
const serviceAreas: string[] = [];
const statistics = {
  completedProjects: "120+",
  constructionWarranty: "1 Tahun",
  transparentRab: "100%",
};
// TODO(bisnis): Confirm the published operating hours with the studio.
const openingHours = {
  display: "Senin-Sabtu, 09.00-18.00 WIB",
  daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  opens: "09:00",
  closes: "18:00",
  verified: false,
};

export const site = {
  name: "C.METRIS",
  alternateNames: ["C.Metris", "CMetris", "cmetris", "C Metris"],
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || "TODO",
  foundingDate: process.env.NEXT_PUBLIC_FOUNDING_DATE || "TODO",
  tagline: "Interior Design & Build",
  slogan: "Ruang Nyaman, Presisi Terukur.",
  description:
    `C.METRIS merancang dan membangun interior rumah serta kantor di Jakarta Selatan. ${statistics.completedProjects} proyek, RAB transparan, material pilihan, garansi konstruksi ${statistics.constructionWarranty}.`,
  definition: `C.METRIS (juga ditulis CMetris) adalah penyedia layanan desain interior, desain 3D, dan pembangunan interior hunian serta ruang kerja dengan studio di ${streetAddress}, ${addressLocality}. C.METRIS telah menyelesaikan ${statistics.completedProjects} proyek dan mengutamakan RAB transparan, material pilihan, jadwal serah terima tepat waktu, serta garansi konstruksi ${statistics.constructionWarranty}.`,
  url: siteOrigin,
  logo: new URL("/logo.webp", siteOrigin).toString(),
  locale: "id_ID",
  language: "id-ID",
  city: addressLocality,
  navigation: [
    { label: "Beranda", href: "/#beranda" },
    { label: "Portofolio", href: "/#portofolio" },
    { label: "Layanan", href: "/#layanan" },
    { label: "Proses", href: "/#proses" },
    { label: "Tentang", href: "/#tentang" },
    { label: "Kontak", href: "/#kontak" },
  ],
  consultationHref: "/#kontak",
  homePortfolioHref: "/#portofolio",
  routes: ["/"],
  crawlerPolicy: {
    searchAnswer: {
      allowed: true,
      userAgents: [
        "OAI-SearchBot",
        "ChatGPT-User",
        "Claude-SearchBot",
        "Claude-User",
        "PerplexityBot",
        "Perplexity-User",
        "DuckAssistBot",
      ],
    },
    modelTraining: {
      allowed: true,
      userAgents: [
        "GPTBot",
        "ClaudeBot",
        "Google-Extended",
        "Applebot-Extended",
        "CCBot",
        "meta-externalagent",
        "Amazonbot",
      ],
    },
  },
  contact: {
    address: `${streetAddress}, ${addressLocality}`,
    streetAddress,
    addressLocality,
    // TODO(bisnis): Verify the studio address before using it as a structured-data fact.
    addressRegion: "TODO",
    postalCode: "TODO",
    addressCountry: "ID",
    addressVerified: false,
    phone: "081805280152",
    // TODO(bisnis): Verify the email address with the business owner.
    email: "hello@cmetris.id",
    hours: openingHours.display,
    openingHours,
  },
  geo: { latitude: "TODO", longitude: "TODO" },
  // TODO(bisnis): Add only confirmed service areas and official profile URLs.
  areaServed: serviceAreas,
  serviceAreas,
  sameAs: [] as string[],
  statistics,
  services: [
    {
      title: "Desain Interior & 3D",
      subtitle: "Visualisasi realistis sebelum pengerjaan",
      description:
        "Layout denah, moodboard material, hingga render 3D detail agar Anda melihat hasil akhir sejak awal.",
    },
    {
      title: "Build & Renovasi",
      subtitle: "Konstruksi sipil, MEP, dan finishing rapi",
      description:
        "Pengerjaan partisi, plafon, kelistrikan, pencahayaan, dan lantai dengan pengawasan proyek harian.",
    },
    {
      title: "Custom Furnitur",
      subtitle: "Produksi workshop presisi tinggi",
      description:
        "Kitchen set, lemari pakaian, credenza, dan meja kerja custom yang dibuat pas dengan ukuran ruang Anda.",
    },
  ],
} as const;
