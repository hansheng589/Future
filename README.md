# FUTURE — situs pembacaan numerologi, zodiak, shio, weton, elemen & tarot

Situs statis + Cloudflare Pages Functions, **tanpa build step** (output = root repo).

## Cara membuka
1. **Di aplikasi/previewer (paling mudah):** buka `FUTURE-offline.html` — satu berkas mandiri (ada di samping zip, di luar folder situs) yang memuat **seluruh situs**: beranda pembacaan + 143 halaman ensiklopedia + 404, dengan seluruh data, font, CSS, dan 78 kartu tarot tertanam. Navigasi antarhalaman lewat rute hash internal (`#/zodiak/`, `#/tarot/the-fool/`, dst). Catatan: previewer satu-berkas **tidak bisa** menjalankan `index.html` situs multi-file ini — tampilannya jadi "cuma tulisan"; untuk melihat di aplikasi selalu pakai `FUTURE-offline.html`.
2. **Lengkap dari folder:** ekstrak `Future-site.zip` → buka `index.html` di browser. Seluruh situs berjalan langsung dari folder (tanpa server). Latar 3D Three.js hanya aktif saat di-serve via http(s) — mis. `python3 -m http.server` dari dalam folder hasil ekstrak — itu bonus, bukan syarat; lapisan aurora/bintang CSS tetap tampil di mana pun.
3. **Online:** buka **https://gescnc.eu.org/** — catatan: yang tayang saat penulisan ini masih versi lama; agar versi terbaru tayang, unggah ulang isi folder `Future/` ini ke Cloudflare Pages (Pages → Create project → **Upload assets** → seret isi folder, bukan foldernya).

## Struktur
- `index.html`, `styles.css`, `app.js` — halaman pembacaan bergeser per bab (0–9). Motion: GSAP + ScrollTrigger + Lenis (CDN, versi dipin; Lenis aktif di desktop ber-pointer saja, HP memakai scroll-snap native, ada fallback `IntersectionObserver` bila CDN gagal).
- `js/three-main.js` — grafis 3D Three.js 0.170 (importmap jsdelivr): langit bintang nyata HYG (mag ≤ 5,5, warna B–V), garis konstelasi IAU (d3-celestial) dengan label bintang, medali shio PBR dengan environment map, kartu tarot dengan shader foil yang bergeser mengikuti sudut pandang, efek elemen spesifik per Wu Xing (bara Api + haze panas, gelombang & caustic Air, daun Kayu bervariasi, percikan Logam berkedip + pecahan memantul, debu & batu Tanah melayang; cross-fade ±600 ms), tekstur batik bab weton, bloom. Semua gerakan pasif (mengikuti waktu), fallback CSS bila WebGL mati.
- `data/*.js` — seluruh konten: 78 kartu tarot RWS 1909 (semua field), 12 zodiak, 12 shio + 60 kombinasi elemen, 35 weton, 5 elemen Wu Xing, numerologi 1–9 + master 11/22/33.
- `assets/tarot/*.webp` — 78 ilustrasi asli Rider–Waite–Smith 1909 (Pamela Colman Smith, domain publik), 600×1040.
- `assets/fonts/` — font self-host (Cormorant Garamond & Plus Jakarta Sans, OFL).
- `assets/starfield/` — data bintang HYG v4.4 (CC-BY-SA 4.0) & garis konstelasi (d3-celestial, BSD-3).
- `/zodiak`, `/shio`, `/tarot`, `/weton`, `/elemen`, `/numerologi` — ensiklopedia statis (145 halaman) + `sitemap.xml`, `robots.txt`, `404.html`.
- `functions/api/read.js`, `functions/api/health.js` — Pages Functions.

## Deploy (Cloudflare Pages)
1. Hubungkan repo, **build command: kosong**, **output directory: /** (root).
2. Set environment variable `GEMINI_API_KEYS` (daftar kunci, dipisah koma) di Settings → Variables.
3. `GET /api/health` → `{ok:true,hasKeys:true,keyCount:18}` setelah kunci diisi.
4. Jangan pernah commit kunci / `.env` / `key.txt` — pemindai pola kunci Google (empat karakter awal khasnya) harus kosong di seluruh repo.

## Data uji (wajib benar)
Budi Santoso, 1990-05-15 → **Taurus · Kuda Logam · Selasa Pon (neptu 10 = 3+7) · Logam · Destiny 4 · The Emperor**.
Lahir 2026-02-16 → **Ular Kayu**; 2026-02-17 → **Kuda Api** (batas Imlek 17 Feb 2026).

## Regenerate ensiklopedia
Bila data `data/*.js` berubah: `node scripts/build_encyclopedia.js` (di luar repo situs), lalu commit hasil HTML-nya.

## Kredit
Ilustrasi tarot: Pamela Colman Smith (RWS 1909), domain publik. Data bintang: HYG v4.4 (astronexus, CC-BY-SA 4.0). Garis konstelasi: d3-celestial (Olaf Frohn, BSD-3). Kalender Imlek: dihitung dari referensi konversi lunar, diuji pada 1990-01-27, 2024-02-10, 2025-01-29, 2026-02-17.
