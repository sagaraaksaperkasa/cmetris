import { site } from "@/config/site";

export const chatbotConfig = {
  title: `Asisten ${site.name}`,
  brandInitials: site.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2),
  subtitle: "Siap bantu estimasi & konsep",
  launcherLabel: "Tanya AI Interior",
  greeting: `Halo! Saya asisten ${site.name}. Mau hitung estimasi renovasi atau cari referensi desain ruangan?`,
  inputPlaceholder: "Tanya estimasi atau desain...",
  disclaimer: "Jawaban AI bersifat perkiraan awal. RAB final setelah survei.",
  quickReplies: [
    { key: "survey", label: "Jadwalkan survei" },
    { key: "materials", label: "Pilihan material", prompt: "Pilihan material apa saja yang tersedia?" },
  ],
  consultationHref: site.consultationHref,
} as const;
