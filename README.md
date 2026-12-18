# C.METRIS

Website company profile C.METRIS menggunakan Next.js App Router dan Ant Design.

## Menjalankan proyek

1. Jalankan `npm install`.
2. Salin `.env.example` menjadi `.env.local` dan isi `NEXT_PUBLIC_SITE_URL` dengan origin publik sebelum deployment. Tanpa konfigurasi, metadata dan sitemap memakai `http://localhost:3000` untuk pengembangan.
3. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

Validasi dengan `npm run lint` dan `npm run build`.

Ant Design 6 mendukung React 19. Override `@ant-design/cssinjs` menyamakan versi yang digunakan Ant Design dan registry agar style SSR menggunakan cache yang sama. ESLint 9 dipilih karena peer dependency plugin ESLint yang digunakan konfigurasi Next.js belum mendukung ESLint 10.

## Data yang masih diperlukan

Gambar Open Graph, alamat, kontak, media sosial, dan area layanan masih menunggu aset atau data terverifikasi. Logo dan foto hero menggunakan aset di `public/`. Tautan navigasi selain beranda dan konsultasi masih menuju halaman yang belum dibuat. Perbarui `public/llms.txt` bersamaan dengan informasi bisnis di `src/config/site.ts`.
