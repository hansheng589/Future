/* Cloudflare Pages Function: POST /api/read
   Membaca key HANYA dari env GEMINI_API_KEYS (comma-separated, dari Cloudflare secret).
   Key tidak pernah di-log atau di-return. Rotasi key jika 429/503/5xx.
   Model utama gemini-3.5-flash-lite, fallback gemini-3.5-flash, lalu gemini-flash-latest. */
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-latest'];

function buildFallback(calc) {
  if (!calc) return 'Hasil kalkulator tersedia di halaman ini.';
  const n = calc.nums || {};
  const t = (calc.three || []).map((x) => x.name).join(', ');
  const parts = [
    `${calc.name || ''}, angka destiny namamu ${n.destiny ?? '—'}, zodiak ${calc.zodiac?.name || '—'}, shio ${calc.shio?.animal || ''} ${calc.shio?.element || ''}, weton ${calc.weton?.name || ''} (neptu ${calc.weton?.neptu ?? '—'}), elemen ${calc.element?.name || '—'}.`,
    `Kartu tarot namamu ${calc.tarot?.major?.name || '—'} dan tiga kartumu: ${t}.`,
    'Watakmu terbentuk dari kombinasi ketekunan elemenmu dan keberanian zodiakmu: mulai dari satu langkah kecil yang bisa diselesaikan minggu ini, jaga hubungan yang mendukungmu, dan berani menutup satu pintu agar pintu lain terbuka.',
  ];
  return parts.join('\n\n');
}

/* Bersihkan data sebelum dikirim ke Gemini: buang angka perantara dan kode warna
   (angka mentah total/vow/cons dan hex seperti #d4a373) — itu langkah hitung internal,
   bukan ramalan, dan Gemini sebelumnya salah mengartikannya sebagai "angka karmik". */
const COLOR_NAMES = { Kayu: 'hijau', Api: 'oranye', Tanah: 'cokelat tanah', Logam: 'emas', Air: 'biru' };
function sanitizeCalc(calc) {
  const c = JSON.parse(JSON.stringify(calc || {}));
  if (c.nums) delete c.nums.raw;
  if (c.element) { c.element.warna = COLOR_NAMES[c.element.name] || ''; delete c.element.color; }
  return c;
}

function buildPrompt(name, birthdate, calc) {
  const today = new Date().toISOString().slice(0, 10);
  return `Kamu adalah peramal refleksi diri yang hangat, jujur, dan tidak melebih-lebihkan. Tulis dalam Bahasa Indonesia yang natural, personal, dan menyentuh, seolah berbicara langsung kepada orang ini. Jangan memakai format template kaku dan jangan mengulang data mentah begitu saja — sintesiskan semuanya menjadi SATU narasi yang utuh dan mengalir.

ATURAN:
- Semua fakta harus berasal dari "Hasil perhitungan" di bawah. Jangan mengganti zodiak, shio, weton, elemen, angka, atau kartu, dan jangan mengarang tanggal, peristiwa, atau nama yang tidak ada di data.
- Pakai bahasa awam yang gampang dibaca. Istilah seperti Destiny (angka takdir dari namamu), Soul Urge (dorongan batin), dan Personality (kesan yang dilihat orang lain) boleh dipakai, tapi sebutkan masing-masing cukup sekali saja dan langsung jelaskan artinya dengan kata sederhana. Jangan menumpuk istilah.
- Jangan memakai judul bernomor atau daftar — tulis sebagai paragraf yang mengalir.

Hari ini: ${today}. Nama: ${name}. Tanggal lahir: ${birthdate}.
Hasil perhitungan (sudah dihitung dengan benar, jangan dihitung ulang):
${JSON.stringify(sanitizeCalc(calc), null, 2)}

Tulis narasi dalam 4 paragraf: 1) Watak dan karakter inti, 2) Kekuatan dan tantangan, 3) Cinta, relasi, dan pekerjaan, 4) Prediksi dan langkah ke depan (bulan-bulan mendatang, realistis dan membumi). Sebutkan secara alami zodiak, shio, weton, elemen, angka numerologi, dan kartu tarotnya sebagai bagian dari cerita, bukan daftar. Akhiri dengan satu kalimat penutup yang menguatkan. Panjang total sekitar 350-500 kata.`;
}

async function callGemini(model, key, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1200 },
    }),
  });
  if (!res.ok) {
    const err = new Error(`Gemini ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text.trim()) throw Object.assign(new Error('Empty response'), { status: 502 });
  return text.trim();
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body = {};
  try { body = await request.json(); } catch { return Response.json({ synthesis: null, error: 'Body JSON tidak valid' }, { status: 400 }); }
  const { name, birthdate, calc } = body;
  if (!name || typeof name !== 'string' || name.trim().length < 2 || !birthdate) {
    return Response.json({ synthesis: null, error: 'Nama dan tanggal lahir wajib diisi' }, { status: 400 });
  }
  const rawKeys = (env.GEMINI_API_KEYS || '').split(',').map((k) => k.trim()).filter(Boolean);
  const fallback = buildFallback(calc);
  if (rawKeys.length === 0) {
    return Response.json({ synthesis: null, fallback, error: 'AI tidak tersedia' }, { status: 503 });
  }
  const prompt = buildPrompt(name.trim(), birthdate, calc || {});
  let lastStatus = 0;
  for (let ki = 0; ki < rawKeys.length; ki++) {
    for (let mi = 0; mi < MODELS.length; mi++) {
      try {
        const synthesis = await callGemini(MODELS[mi], rawKeys[ki], prompt);
        return Response.json({ synthesis, model: MODELS[mi], keyIndex: ki, fallbackUsed: mi > 0 });
      } catch (e) {
        lastStatus = e.status || 0;
        const retryable = e.status === 429 || e.status === 503 || (e.status >= 500 && e.status < 600);
        if (!retryable) break; // 400/401/403/404: key/model bermasalah, lanjut ke key berikutnya
      }
    }
  }
  return Response.json({ synthesis: null, fallback, error: 'AI tidak tersedia', lastStatus }, { status: 503 });
}
