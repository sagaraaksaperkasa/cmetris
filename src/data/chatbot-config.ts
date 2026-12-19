import { site } from "@/config/site";

export const chatbotConfig = {
  title: `Asisten ${site.name}`,
  brandInitials: site.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2),
  subtitle: "Konsultasi desain interior",
  launcherLabel: "Tanya AI Interior",
  greeting: `Halo! Saya asisten desain interior ${site.name}. Ceritakan fungsi ruang, ukuran, gaya yang disukai, atau kisaran anggaran. Saya bantu susun konsep awal yang fungsional dan realistis.`,
  inputPlaceholder: "Ceritakan kebutuhan ruang Anda...",
  disclaimer: "Jawaban AI bersifat perkiraan awal. RAB final setelah survei.",
  quickReplies: [
    { key: "survey", label: "Jadwalkan survei" },
    {
      key: "living-room",
      label: "Konsep ruang keluarga 4 × 5 m",
      prompt:
        "Bantu susun konsep interior ruang keluarga berukuran 4 × 5 m untuk keluarga kecil dengan gaya Japandi. Berikan ide tata ruang, palet warna, furnitur utama, dan pencahayaan. Tandai asumsi yang perlu dikonfirmasi.",
    },
    {
      key: "kitchen-materials",
      label: "Material kitchen set mudah dirawat",
      prompt:
        "Rekomendasikan material untuk kitchen set rumah yang digunakan setiap hari dan mudah dirawat. Jelaskan kelebihan, kekurangan, dan hal yang perlu dipertimbangkan sebelum memilih; jangan mengarang harga atau klaim spesifikasi produk.",
    },
    {
      key: "kitchen-budget",
      label: "Acuan biaya kitchen set 3 m",
      prompt:
        "Jelaskan acuan biaya kitchen set 3 meter dengan kabinet atas dan bawah, finishing HPL premium, desain 3D, dan instalasi. Sebutkan bahwa nilainya perkiraan awal dan RAB final ditentukan setelah survei.",
    },
  ],
  consultationHref: site.consultationHref,
} as const;
