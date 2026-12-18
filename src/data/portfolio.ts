export type PortfolioCategory = "Ruang Tamu" | "Dapur" | "Kamar Tidur" | "Kantor";

export type PortfolioProject = {
  slug: string;
  title: string;
  category: PortfolioCategory;
  description: string;
  location: string;
  areaSqm: number;
  image: { src: string; alt: string };
  detail: {
    fullDescription: string;
    mainMaterials: string;
    duration: string;
    scope: string;
  };
};

export function formatProjectMeta(project: Pick<PortfolioProject, "location" | "areaSqm">) {
  return `${project.location} • ${project.areaSqm} m²`;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    slug: "hunian-kemang-timur",
    title: "Hunian Kemang Timur",
    category: "Ruang Tamu",
    description:
      "Panel dinding kayu oak vertikal dengan pencahayaan hangat tidak langsung untuk area berkumpul keluarga.",
    location: "Jakarta Selatan",
    areaSqm: 48,
    image: {
      src: "/portofolio_ruang_tamu_hunian_kemang_timur.webp",
      alt: "Ruang keluarga dengan sofa krem menghadap panel kayu vertikal dan jendela kaca lebar.",
    },
    detail: {
      fullDescription:
        "Panel dinding kayu oak vertikal dengan pencahayaan hangat tidak langsung untuk area berkumpul keluarga. Tata letak terbuka memaksimalkan sirkulasi cahaya alami dan kenyamanan visual.",
      mainMaterials: "Kayu Oak & Travertine",
      duration: "5 Minggu",
      scope: "Desain 3D & Build",
    },
  },
  {
    slug: "residensi-menteng",
    title: "Residensi Menteng",
    category: "Dapur",
    description:
      "Kabinet dapur matte obsidian dengan meja island marmer gelap dan kompartemen penyimpanan tersembunyi.",
    location: "Jakarta Pusat",
    areaSqm: 28,
    image: {
      src: "/portofolio_dapur_residensi_menteng.webp",
      alt: "Dapur modern dengan island marmer gelap, kabinet hitam, aksen kayu, dan cahaya dari jendela.",
    },
    detail: {
      fullDescription:
        "Kabinet dapur matte obsidian dengan meja island marmer gelap dan kompartemen penyimpanan tersembunyi. Dilengkapi sistem engsel soft-close dan pencahayaan bawah kabinet.",
      mainMaterials: "HPL Matte & Marmer Nero",
      duration: "4 Minggu",
      scope: "Custom Kitchen Set",
    },
  },
  {
    slug: "suite-senopati",
    title: "Suite Senopati",
    category: "Kamar Tidur",
    description:
      "Kamar tidur utama dengan panel walnut peredam suara dan pencahayaan tidur yang menenangkan.",
    location: "Jakarta Selatan",
    areaSqm: 36,
    image: {
      src: "/portofolio_kamar_tidur_suite_senopati.webp",
      alt: "Kamar tidur dengan ranjang bernuansa krem di depan panel kayu walnut dan jendela tinggi.",
    },
    detail: {
      fullDescription:
        "Kamar tidur utama dengan panel walnut peredam suara dan pencahayaan tidur yang menenangkan. Lemari pakaian built-in menyatu rapi dengan dinding tanpa gagang menonjol.",
      mainMaterials: "Walnut Veneer & Linen",
      duration: "4 Minggu",
      scope: "Desain 3D & Furnitur",
    },
  },
  {
    slug: "studio-eksekutif-scbd",
    title: "Studio Eksekutif SCBD",
    category: "Kantor",
    description:
      "Ruang kerja modern dengan partisi kaca akustik, rak built-in ber-LED, dan tata kabel terintegrasi.",
    location: "SCBD Sudirman",
    areaSqm: 110,
    image: {
      src: "/portofolio_kantor_studio_eksekutif_scbd.webp",
      alt: "Ruang kerja eksekutif dengan meja konferensi, rak berlampu, dan partisi kaca menghadap kota.",
    },
    detail: {
      fullDescription:
        "Ruang kerja modern dengan partisi kaca akustik, rak built-in ber-LED, dan tata kabel terintegrasi untuk menjaga meja kerja tetap rapi sepanjang hari.",
      mainMaterials: "Akustik Kayu & Kaca Tempered",
      duration: "6 Minggu",
      scope: "Design & Build Lengkap",
    },
  },
];
