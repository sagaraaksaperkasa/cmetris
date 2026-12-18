import { site } from "@/config/site";
import { portfolioProjects } from "@/data/portfolio";

const exampleDurations = Array.from(
  new Set(portfolioProjects.map((project) => project.detail.duration)),
).join(", ");

export type FaqEntry = {
  question: string;
  answer: string;
};

export const faqEntries: FaqEntry[] = [
  {
    question: "Apa itu C.METRIS?",
    answer: site.definition,
  },
  {
    question: "Apa saja layanan C.METRIS?",
    answer: `Layanan C.METRIS meliputi ${site.services
      .map((service) => service.title)
      .join(", ")}.`,
  },
  {
    question: "Di mana studio C.METRIS dan kapan jam operasionalnya?",
    answer: `Studio C.METRIS beralamat di ${site.contact.address}. Jam operasional: ${site.contact.hours}.`,
  },
  {
    question: "Apakah RAB proyek dibuat transparan?",
    answer:
      "Ya. C.METRIS mengutamakan RAB yang transparan agar lingkup dan biaya proyek dapat dibahas dengan jelas sebelum pengerjaan.",
  },
  {
    question: "Berapa lama garansi konstruksi C.METRIS?",
    answer: `C.METRIS memberikan garansi konstruksi selama ${site.statistics.constructionWarranty}.`,
  },
  {
    question: "Bagaimana cara memulai konsultasi proyek?",
    answer:
      "Isi formulir konsultasi pada bagian Kontak di situs ini. Pesan konsultasi akan diteruskan ke WhatsApp studio.",
  },
  {
    question: "Berapa lama pengerjaan proyek interior?",
    answer: `Durasi bergantung pada lingkup setiap proyek. Contoh proyek pada portofolio C.METRIS tercatat berlangsung ${exampleDurations}.`,
  },
];
