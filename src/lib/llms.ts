import { site } from "@/config/site";
import { faqEntries } from "@/data/faq";
import { portfolioProjects } from "@/data/portfolio";

export function buildLlmsText(): string {
  const links = site.navigation
    .map(({ label, href }) => `- ${label}: ${new URL(href, site.url).toString()}`)
    .join("\n");
  const services = site.services
    .map(({ title, description }) => `- ${title}: ${description}`)
    .join("\n");
  const projects = portfolioProjects
    .map((project) => {
      const details = [
        project.detail.mainMaterials !== "TODO"
          ? `Material utama: ${project.detail.mainMaterials}`
          : null,
        project.detail.duration !== "TODO" ? `Durasi: ${project.detail.duration}` : null,
        project.detail.scope !== "TODO" ? `Lingkup: ${project.detail.scope}` : null,
      ]
        .filter((detail): detail is string => detail !== null)
        .join("; ");

      return `- ${project.title} — ${project.category}, ${project.location}, ${project.areaSqm} m². ${project.detail.fullDescription}${details ? ` ${details}.` : ""}`;
    })
    .join("\n");
  const frequentlyAsked = faqEntries
    .map(({ question, answer }) => `- ${question} ${answer}`)
    .join("\n");
  const areaServed =
    site.areaServed.length > 0
      ? site.areaServed.map((area) => `- ${area}`).join("\n")
      : "- TODO: Verifikasi area layanan.";
  const socials =
    site.sameAs.length > 0
      ? site.sameAs.map((url) => `- ${url}`).join("\n")
      : "- TODO: Tambahkan tautan profil resmi setelah diverifikasi.";

  // Google does not use llms.txt; its effect on other vendors has not been established.
  return `# ${site.name}

> Nama: ${site.name} (varian penulisan: ${site.alternateNames.join(", ")}). ${site.tagline}. ${site.description}

## Tentang

${site.definition}

## Layanan

${services}

## Area layanan

${areaServed}

## Portofolio

${projects}

## Tanya jawab

${frequentlyAsked}

## Kontak

- Alamat studio: ${site.contact.address}
- WhatsApp: ${site.contact.phone}
- Email: ${site.contact.email}
- Jam operasional: ${site.contact.hours}
- Profil resmi:
${socials}

## Halaman penting

${links}
`;
}
