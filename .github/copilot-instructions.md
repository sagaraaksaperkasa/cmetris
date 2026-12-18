# C.METRIS — Copilot Instructions

Instruksi ini berlaku untuk semua saran, edit, dan kode yang dihasilkan Copilot di repository ini. Baca seluruhnya sebelum menulis kode.

## 1. Konteks Proyek

- **Brand:** C.METRIS — _Interior Design & Build_
- **Jenis:** Website company profile untuk bisnis desain dan konstruksi interior (hunian dan ruang kerja)
- **Bahasa konten:** Bahasa Indonesia (`lang="id"`, locale `id_ID`)
- **Target:** Calon klien hunian dan ruang kerja yang mencari kontraktor/desainer interior dengan biaya jelas dan jadwal tepat waktu
- **Tagline & nilai jual:** "Ruang Nyaman, Presisi Terukur." — RAB transparan, material pilihan, jadwal serah terima tepat waktu, garansi konstruksi 1 tahun
- **Tema visual:** Dark, premium, minimalis, dengan aksen merah. Nilai warna, font, dan spacing yang final **mengikuti design system** (lihat bagian 5).

## 2. Tech Stack

| Area      | Pilihan                                                                                                        |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| Framework | Next.js (App Router), TypeScript strict                                                                        |
| UI        | Ant Design (antd) + `@ant-design/nextjs-registry` + `@ant-design/icons`                                        |
| Styling   | Design token antd via `ConfigProvider`. CSS Module hanya jika benar-benar tidak bisa lewat komponen/token antd |
| Font      | `next/font` (jangan memuat font lewat `<link>` manual)                                                         |
| Rendering | Server Components secara default                                                                               |

Pastikan versi antd kompatibel dengan versi React yang terpasang. Jika perlu patch kompatibilitas, ikuti dokumentasi resmi antd.

## 3. ATURAN UTAMA: Hindari HTML Tag Mentah

**Jangan menulis tag HTML mentah di JSX** (`div`, `span`, `p`, `h1`–`h6`, `a`, `button`, `ul`, `li`, `section`, `img`, dll). Gunakan komponen Ant Design atau komponen Next.js.

### Pemetaan pengganti

| Jangan pakai                | Pakai                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `div` (layout)              | `Flex`, `Row` + `Col`, `Space`, `Layout`                                                                               |
| `span`                      | `Typography.Text`, `Tag`                                                                                               |
| `p`                         | `Typography.Paragraph`                                                                                                 |
| `h1`–`h6`                   | `Typography.Title level={1..6}`                                                                                        |
| `a`                         | `Typography.Link`, atau `Button href`, atau `next/link` (`Link`)                                                       |
| `button`                    | `Button`                                                                                                               |
| `ul` / `li`                 | `List`, `Menu`, atau `Flex`                                                                                            |
| `img`                       | `next/image` (`Image`) atau `Image` dari antd untuk galeri/preview                                                     |
| `section` / `nav` / `aside` | `Flex component="section"` / `Flex component="nav"`; atau `Layout`, `Layout.Header`, `Layout.Content`, `Layout.Footer` |
| `hr`                        | `Divider`                                                                                                              |
| `form`, `input`             | `Form`, `Input`                                                                                                        |

Catatan: `Layout.Header`, `Layout.Content`, dan `Layout.Footer` sudah menghasilkan elemen semantik (`header`, `main`, `footer`). Gunakan prop `component` pada `Flex` bila butuh elemen semantik lain, sehingga tidak perlu menulis tag mentah.

### Pengecualian yang diizinkan (hanya ini)

1. `<html>` dan `<body>` di `src/app/layout.tsx` (diwajibkan Next.js).
2. `<script type="application/ld+json">` di dalam satu komponen khusus `src/components/seo/JsonLd.tsx` (diwajibkan untuk structured data).
3. Komponen dari Next.js: `Link`, `Image`, `Script`.

Jika menurut Anda ada kebutuhan lain yang tidak bisa dipenuhi komponen antd, **berhenti dan jelaskan alasannya di komentar/PR** alih-alih langsung memakai tag mentah.

## 4. Struktur Folder

```
.github/
  copilot-instructions.md
  design-system.md          # dari Stitch (token, panduan, aset)
public/
  brand/                    # logo, favicon
  images/                   # foto hero, portofolio
  llms.txt
src/
  app/
    layout.tsx
    page.tsx
    robots.ts
    sitemap.ts
  components/
    layout/                 # Header, Footer, ...
    sections/               # Hero, Services, Portfolio, ...
    seo/                    # JsonLd
  config/
    site.ts                 # nama, URL, kontak, nav, sosial (satu sumber kebenaran)
  lib/
    seo.ts                  # helper metadata & schema
  theme/
    themeConfig.ts          # token antd dari design system
```

Aturan:

- Satu komponen per file, nama file `PascalCase.tsx`.
- Komponen section diberi nama deskriptif (`Hero`, `ServicesGrid`), bukan generik.
- Semua teks navigasi, kontak, URL, dan nama brand diambil dari `src/config/site.ts`, jangan di-hardcode di komponen.

## 5. Design System

- Sumber kebenaran: file `.github/design-system.md` (diekspor dari Stitch). **Baca file ini sebelum membuat atau mengubah UI.**
- Terjemahkan token (warna, tipografi, radius, spacing, shadow) ke `src/theme/themeConfig.ts` dan teruskan lewat `ConfigProvider`. Gunakan `theme.darkAlgorithm` bila design system berbasis dark.
- **Dilarang hardcode** nilai warna hex, ukuran font, atau radius di komponen. Gunakan token (`theme.useToken()`) atau prop bawaan antd.
- Jika design system belum memuat suatu token, tambahkan placeholder bertanda `// TODO(design-system)` di `themeConfig.ts` dan jangan mengarang nilai di komponen.
- Override styling komponen antd lewat `components` pada theme config, bukan `!important` atau selector CSS global.
- Layout responsif memakai grid antd (`Row`/`Col`, `Grid.useBreakpoint`) dengan pendekatan mobile-first.

## 6. Konvensi Next.js & React

- Default **Server Component**. Tambahkan `"use client"` hanya jika perlu state/efek/event (contoh: menu mobile `Drawer`, penanda nav aktif). Pisahkan bagian interaktif ke komponen kecil agar sisa halaman tetap server-rendered.
- Bungkus root dengan `AntdRegistry` dan `ConfigProvider` di `layout.tsx`.
- Gunakan `next/image` dengan `alt` bermakna, `sizes` yang benar, dan `priority` untuk gambar LCP (hero).
- Gunakan `next/font` untuk font dan set `display: swap`.
- Gunakan TypeScript strict; hindari `any`. Definisikan tipe props secara eksplisit.
- Gunakan import alias `@/` untuk `src/`.
- Jangan menambahkan dependensi baru tanpa alasan jelas; sebutkan alasannya saat menambahkan.

## 7. SEO

- Gunakan **Metadata API** Next.js (`export const metadata` / `generateMetadata`). Jangan memakai `next/head`.
- Set `metadataBase`, `title.template`, `description`, `alternates.canonical`, `openGraph` (`locale: "id_ID"`, `type`, `images`), dan `twitter`.
- Setiap halaman wajib punya: **satu `Typography.Title level={1}`**, judul dan meta description unik, hierarki heading berurutan (tidak melompat level).
- Buat `src/app/robots.ts` dan `src/app/sitemap.ts` (otomatis dari daftar route di `site.ts`).
- Structured data JSON-LD lewat `JsonLd.tsx`:
  - Beranda: `Organization` / `HomeAndConstructionBusiness` + `WebSite`
  - Halaman layanan: `Service`
  - Portofolio: `ImageObject` / `CreativeWork`
  - FAQ: `FAQPage`
  - Semua halaman selain beranda: `BreadcrumbList`
- Link internal memakai `next/link` dengan teks anchor deskriptif (bukan "klik di sini").
- Performa adalah faktor SEO: jaga LCP, CLS, dan INP. Gambar harus punya dimensi, tanpa layout shift.

## 8. GEO (Generative Engine Optimization)

Tujuan: konten mudah dipahami, dikutip, dan dirujuk oleh mesin pencari berbasis AI (ChatGPT, Gemini, Perplexity, Claude, Google AI Overviews).

- **Jawaban di awal:** setiap section dan halaman dibuka dengan kalimat definisi/jawaban yang ringkas, lalu detail. Hindari paragraf pembuka yang berputar-putar.
- **Fakta spesifik dan dapat diverifikasi:** gunakan angka konkret (jumlah proyek, durasi garansi, rentang waktu pengerjaan). Jangan menulis klaim yang tidak bisa dibuktikan.
- **Konsistensi entitas:** nama brand, alamat, telepon, dan area layanan harus identik di UI, metadata, JSON-LD, dan `llms.txt`, semuanya dari `site.ts`.
- **Konten server-rendered:** informasi penting tidak boleh hanya muncul setelah JavaScript client dijalankan.
- **Struktur yang mudah di-parse:** heading deskriptif, daftar, tabel, dan FAQ berformat pertanyaan–jawaban.
- **Sinyal lokal:** isi `areaServed`, `address`, `geo`, `openingHoursSpecification`, dan `sameAs` (sosial media) pada JSON-LD bila datanya tersedia. Jangan mengarang data; gunakan placeholder `TODO`.
- **`public/llms.txt`:** ringkasan bisnis, layanan, area layanan, dan tautan halaman penting dalam format Markdown.
- **`robots.ts`:** secara default izinkan crawler AI utama (mis. `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`). Buat daftar ini mudah dikonfigurasi di satu tempat.
- Tampilkan bukti kredibilitas: portofolio nyata, testimoni, proses kerja, garansi, dan penulis/tim bila ada.

## 9. Konten & Bahasa

- Semua teks UI dan konten dalam **Bahasa Indonesia** yang natural, hangat, dan profesional. Kode, nama variabel, dan komentar dalam bahasa Inggris.
- Gunakan istilah industri yang umum: RAB, desain 3D, interior, kontraktor, serah terima, garansi konstruksi.
- Jangan mengarang testimoni, alamat, nomor telepon, atau angka. Gunakan placeholder bertanda `TODO` bila data belum ada.

## 10. Aksesibilitas

- Gambar informatif punya `alt` deskriptif; gambar dekoratif memakai `alt=""`.
- Kontras teks memenuhi WCAG AA (terutama di atas foto gelap; gunakan overlay gradien).
- Semua elemen interaktif dapat diakses keyboard dan punya state fokus yang terlihat.
- Tombol ikon wajib punya `aria-label`.
- Hormati `prefers-reduced-motion` untuk animasi.

## 11. Definition of Done

Sebelum menyatakan tugas selesai:

- [ ] Tidak ada tag HTML mentah di luar pengecualian bagian 3
- [ ] Tidak ada nilai warna/ukuran hardcode (semua lewat token)
- [ ] `npm run lint` dan `npm run build` lulus tanpa error
- [ ] Tampilan benar di mobile (≥360px), tablet, dan desktop
- [ ] Metadata, heading (satu H1), dan alt gambar sudah benar
- [ ] Konten penting ter-render di server
- [ ] Tidak ada data karangan; placeholder ditandai `TODO`
