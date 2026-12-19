import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MarkdownMessage from "@/components/chatbot/MarkdownMessage";
import { Flex, Title } from "@/components/Antd";
import chatStyles from "@/components/chatbot/Chatbot.module.css";
import styles from "./page.module.css";

type FixtureStyle = CSSProperties & {
  "--fixture-width": string;
};

const fixtures = [
  {
    title: "Jawaban panjang — 320 px",
    width: 320,
    content: `Ruang keluarga 4 × 5 m dapat terasa lapang dengan zoning sederhana dan jalur sirkulasi yang tidak terhalang.

### Area Tamu
- **Penempatan:** Sofa L-shape menghadap dinding utama.
- **Catatan:** Sisakan jalur sirkulasi yang nyaman.

### Area Konsumsi
- **Penempatan:** Meja makan kompak di sisi panjang ruangan.

### Area Penyimpanan
- **Penempatan:** Rak tertutup di dekat area duduk.

**Asumsi:** Pintu berada di salah satu sisi pendek dan posisi jendela belum diketahui.`,
  },
  {
    title: "Tabel 3 kolom — 375 px",
    width: 375,
    content: `| Material | Kelebihan | Perawatan |
|---|---|---|
| HPL | Pilihan motif beragam | Lap dengan kain lembap |
| Plywood | Konstruksi lembaran berlapis | Hindari area basah |
| Solid wood | Serat kayu alami | Ikuti rekomendasi finishing |`,
  },
  {
    title: "Tabel 5 kolom — 768 px",
    width: 768,
    content: `| Area | Fungsi | Material | Pencahayaan | Catatan |
|---|---|---|---|---|
| Duduk | Bersantai | Kain | Ambient | Sisakan sirkulasi |
| Makan | Berkumpul | Kayu | Task | Pilih ukuran proporsional |`,
  },
  {
    title: "Daftar bersarang tiga tingkat",
    width: 375,
    content: `- Area utama
  - Furnitur
    - Sofa
      - Catatan tambahan
  - Pencahayaan
- Area pendukung`,
  },
  {
    title: "URL sangat panjang",
    width: 320,
    content: `Tautan referensi: https://contoh.invalid/${"ruang-interior-".repeat(24)}detail`,
  },
  {
    title: "Markdown belum lengkap",
    width: 375,
    content: "Jawaban bertahap dengan **format tebal yang belum selesai",
    streaming: true,
  },
  {
    title: "Uji keamanan",
    width: 375,
    content: `Tag inert: <script>alert(1)</script>

Tautan tidak aman: [klik](javascript:alert(1))

Gambar tidak dimuat: ![rahasia](https://contoh.invalid/p.png?data=rahasia)

Tautan aman: [situs eksternal](https://example.com) dan [layanan internal](/kontak).

HTML mentah inert: <div onclick="alert(1)">teks</div>`,
  },
] as const;

export const metadata: Metadata = {
  title: "Uji Markdown Chat",
  robots: { index: false, follow: false },
};

export default function ChatMarkdownPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <Flex className={styles.page} component="main" vertical gap="large">
      {fixtures.map((fixture) => {
        const fixtureStyle: FixtureStyle = {
          "--fixture-width": `${fixture.width}px`,
        };

        return (
          <Flex
            className={styles.fixture}
            key={fixture.title}
            style={fixtureStyle}
            vertical
            gap="small"
          >
            <Title className={styles.fixtureLabel} level={5}>
              {fixture.title}
            </Title>
            <Flex
              className={`${chatStyles.messageBubble} ${chatStyles.assistantBubble} ${styles.fixtureBubble}`}
              vertical
            >
              <MarkdownMessage
                content={fixture.content}
                streaming={"streaming" in fixture ? fixture.streaming : false}
              />
            </Flex>
          </Flex>
        );
      })}
    </Flex>
  );
}
