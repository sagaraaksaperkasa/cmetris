import { buildChatbotKnowledge } from "@/data/chatbot-knowledge";
import { pricingReferences } from "@/data/pricing-reference";
import { site } from "@/config/site";
import { CHAT_SYSTEM_PROMPT } from "./chatPrompt";

export function buildChatbotSystemPrompt(): string {
  const pricing = pricingReferences
    .map(
      (item) =>
        `${item.item}: ${item.specification}; acuan ${item.priceRange}; termasuk ${item.includes}.`,
    )
    .join("\n");

  return [
    CHAT_SYSTEM_PROMPT.trim(),
    "",
    `KONTEKS BISNIS TERVERIFIKASI ${site.name.toUpperCase()}`,
    buildChatbotKnowledge(),
    "",
    "ACUAN HARGA",
    pricing,
    "",
    "ATURAN FAKTA",
    `Gunakan hanya informasi perusahaan di atas untuk menjelaskan layanan ${site.name}, harga, kontak, garansi, durasi, area layanan, dan portofolio. Untuk harga, jangan memberi angka di luar acuan yang cocok; nyatakan acuan sebagai perkiraan awal dan jelaskan bahwa RAB final ditetapkan setelah survei.`,
    "",
    "FORMAT RESPONS CHAT",
    "Jawab langsung di awal dalam 1–2 kalimat. Gunakan hanya paragraf pendek, bold, daftar berpoin/bernomor (maksimal dua tingkat), dan judul bagian ### (maksimal satu tingkat). Dilarang memakai tabel, garis pemisah, judul # atau ##, gambar, HTML, atau blok kode kecuali diminta. Setiap butir label-nilai wajib ditulis dalam satu baris dengan label tebal, seperti - **Karakter:** perpaduan warna hangat. Jangan pisahkan label dan isi ke baris berbeda; jangan menaruh titik dua di baris sendiri. Jawaban umum sekitar 120 kata; perencanaan ruang maksimal sekitar 250 kata dan empat bagian. Tulis asumsi hanya dalam satu baris di akhir. Maksimal dua pertanyaan lanjutan di akhir. Jika topik luas, berikan garis besar dan tawarkan untuk merinci.",
  ].join("\n");
}
