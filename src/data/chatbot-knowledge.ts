import { site } from "@/config/site";
import { portfolioProjects } from "@/data/portfolio";

export function buildChatbotKnowledge(): string {
  const serviceAreas = site.serviceAreas.length > 0 ? site.serviceAreas.join(", ") : "Belum dikonfirmasi.";
  const projects = portfolioProjects
    .map(
      (project) =>
        `${project.title} — ${project.category}, ${project.location}, ${project.areaSqm} m². ${project.detail.fullDescription} Material utama: ${project.detail.mainMaterials}; durasi: ${project.detail.duration}; lingkup: ${project.detail.scope}.`,
    )
    .join("\n");

  return [
    `Nama bisnis: ${site.name} — ${site.tagline}.`,
    `Alamat studio: ${site.contact.address}.`,
    `Kontak WhatsApp: ${site.contact.phone}.`,
    `Email: ${site.contact.email}.`,
    `Jam operasional: ${site.contact.hours}.`,
    `Area layanan terverifikasi: ${serviceAreas}`,
    "Portofolio:",
    projects,
  ].join("\n");
}
