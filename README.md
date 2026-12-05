# FUTURE — Kenali Dirimu, Pilih Langkahmu

Website refleksi diri dari nama dan tanggal lahir (sesuai KTP): zodiak Barat,
shio Tionghoa, weton Jawa, elemen Feng Shui Wu Xing, numerologi Pythagoras,
dan tarot 78 kartu — disintesis Gemini menjadi satu narasi personal.

## Cara kerja

1. **Hitung pasti (di `app.js`, tanpa template).** Nama dihitung numerologi
   Pythagoras (Destiny, Soul Urge dari vokal, Personality dari konsonan;
   master number 11/22/33 tidak direduksi). Tanggal lahir dihitung zodiaknya,
   shionya (batas Tahun Baru Imlek 1924–2044 — lahir sebelum Imlek tahun itu
   memakai shio tahun sebelumnya), wetonnya (hari + pasaran; anchor
   1970-01-01 = Kamis Wage; neptu Minggu 5, Senin 4, Selasa 3, Rabu 7,
   Kamis 8, Jumat 6, Sabtu 9; Legi 5, Pahing 9, Pon 7, Wage 4, Kliwon 8),
   dan elemen Wu Xing dari digit akhir tahun lahir
   (0–1 Logam, 2–3 Air, 4–5 Kayu, 6–7 Api, 8–9 Tanah).
   Tarot 3 kartu dipilih PRNG Mulberry32 dari hash nama + tanggal lahir.
2. **Efek 3D.** Three.js (CDN) menggambar partikel latar yang berubah sesuai
   elemen hasil: Api = bara oranye naik, Air = gelombang biru, Kayu = daun
   hijau jatuh, Logam = kilau emas, Tanah = debu coklat. Kartu tarot flip 3D
   (klik) dan tilt mengikuti mouse.
3. **Sintesis AI.** Frontend mengirim hasil kalkulator ke `POST /api/read`
   (Cloudflare Pages Function). Function memakai Gemini dengan rotasi key:
   model utama `gemini-3.5-flash-lite`, fallback `gemini-3.5-flash`, lalu
   `gemini-flash-latest`. Jika semua key gagal, frontend tetap menampilkan
   narasi deterministik dari kalkulator.

## Jalankan lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Mode lokal: kalkulator dan efek 3D jalan penuh. `/api/read` butuh Pages
Functions, jadi sintesis AI hanya aktif setelah deploy (atau via
`npx wrangler pages dev` dengan secret lokal).

## Deploy ke Cloudflare Pages

- Project: `future`, output directory: root (tidak ada build step).
- Domain: `gescnc.eu.org` (sudah terarah ke project ini).
- Secret (jangan pernah commit ke repo): di Cloudflare Dashboard →
  Pages → `future` → Settings → Environment variables → tambahkan
  `GEMINI_API_KEYS` berisi key-key Gemini dipisah koma.
  Cek status: `GET /api/health` → `{ok:true, hasKeys:true, keyCount:N}`.

## Keamanan

- Tidak ada API key di repo ini. Key hanya dibaca dari environment variable
  `GEMINI_API_KEYS` di server (Pages Function). Function tidak pernah
  me-log atau mengembalikan key.
