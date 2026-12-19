# Situs Resmi Qayyid (`https://qayyid.web.id`)

Folder `web/` berisi situs statis resmi **Qayyid (قَيِّدْ)** (`com.qurankitabah`) yang dioptimalkan untuk **SEO**, **AEO** (Answer Engine Optimization), dan **GEO** (Generative Engine Optimization).

## Struktur Berkas

- `index.html` — Beranda utama dengan `JSON-LD` (`WebSite`, `Organization`, `MobileApplication`, `FAQPage` 10 pertanyaan), galeri 8 tangkapan layar, 4 mode Mushaf, dan ringkasan bahasa Inggris.
- `metode-kitabah/index.html` — Halaman pilar edukasi metode Kitabah (`Article`, `HowTo`, `BreadcrumbList`, `FAQPage`).
- `privasi/index.html` — Kebijakan Privasi & panduan Hapus Akun yang sinkron dengan backend Go (`#hapus-akun` / `#delete-account`).
- `404.html` — Halaman fallback 404 ramah pengguna (`noindex, follow`).
- `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `site.webmanifest` — File indeksasi crawler web & AI.
- `CNAME` & `.nojekyll` — Konfigurasi custom domain GitHub Pages (`qayyid.web.id`).

## Catatan Penting Deploy ke GitHub Pages

- Paket **GitHub Free** hanya mengizinkan **GitHub Pages** pada **repositori publik** (untuk repositori privat dibutuhkan paket **GitHub Pro** atau organisasi berbayar).
- Karena repo `robiefendise/Qayyid` saat ini **private**, opsi paling praktis dan gratis Rp0/bulan adalah membuat **1 repositori publik baru** (misalnya `robiefendise/qayyid-web`), menyalin isi folder `web/` ke root repositori tersebut, lalu mengaktifkan **Settings → Pages → Deploy from a branch (`main` / `/(root)`)** dan mengisi Custom Domain `qayyid.web.id`.
- Di **Kelola DNS IDwebhost**, arahkan `A` record `@` ke 4 IP resmi GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) serta `CNAME` `www` ke `robiefendise.github.io`, lalu centang **Enforce HTTPS** di GitHub Pages.
