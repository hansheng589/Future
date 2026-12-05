/* FUTURE — functions/api/read.js (Cloudflare Pages Function, ESM).
   POST /api/read — minta Gemini merangkai narasi pembacaan.
   Kunci API HANYA dari environment GEMINI_API_KEYS (comma-separated). */
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"]; // DIPERBAIKI untuk trial: model 2.5/2.0/1.5 sudah tidak tersedia untuk pengguna baru (404), diganti model yang terbukti jalan di situs live. Sisa file ini tidak diubah.
let lastKeyIndex = 0;

function getKeys(env) {
  const raw = (env && env.GEMINI_API_KEYS) || "";
  return String(raw).split(",").map(s => s.trim()).filter(Boolean);
}

function buildPrompt(d) {
  return [
    "Kamu penulis surat pembacaan diri untuk situs Indonesia bernama FUTURE. Tulis surat pembacaan berbahasa Indonesia yang hangat dan personal.",
    "",
    "ATURAN:",
    "- Panjang 240–340 kata, 4–6 paragraf, mulai dengan menyapa nama panggilan.",
    "- WAJIB menyebut dan mengaitkan data spesifik di bawah (zodiak, shio+elemen, weton+neptu, elemen Wu Xing, angka numerologi, kartu tarot).",
    "- DILARANG kalimat generik seperti 'kamu orang yang unik' atau ramalan tak berdasar. Semua klaim harus diturunkan dari data.",
    "- Bingkai sebagai tradisi dan bumbu refleksi diri, bukan vonis atau klaim ilmiah. Sekali saja sebut bahwa ini perspektif tradisi.",
    "- Nada: hangat, jernih, dewasa; seperti sahabat yang menulis surat, bukan peramal panggung.",
    "- Jangan pakai heading, list, tanda bintang, atau markdown. Hanya paragraf.",
    "",
    "DATA PEMBACAAN:",
    "Nama: " + d.name,
    "Tanggal lahir: " + d.birth,
    d.zodiac ? "Zodiak: " + d.zodiac.nama + " (" + d.zodiac.elemen + ")" : "",
    d.shio ? "Shio: " + d.shio.nama + " " + d.shio.elemen + (d.shio.kombinasi ? "; tafsir kombinasi: " + d.shio.kombinasi : "") : "",
    d.weton ? "Weton Jawa: " + d.weton.hari + " " + d.weton.pasaran + ", neptu " + d.weton.neptu + (d.weton.watak ? "; watak: " + d.weton.watak : "") : "",
    d.element ? "Elemen Feng Shui: " + d.element.nama : "",
    d.numbers ? "Numerologi: Destiny " + d.numbers.destiny + ", Soul Urge " + d.numbers.soulUrge + ", Personality " + d.numbers.personality : "",
    d.nameTarot ? "Kartu tarot nama: " + d.nameTarot.nama : "",
    Array.isArray(d.three) && d.three.length
      ? "Tarot 3 kartu: " + d.three.map(p => p.posisi + " = " + p.nama + (p.reversed ? " (terbalik)" : "") + " [" + p.keywords + "]").join("; ") : ""
  ].filter(Boolean).join("\n");
}

async function callGemini(key, model, prompt) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.85, topP: 0.95, maxOutputTokens: 1400 }
    })
  });
  if (!res.ok) throw new Error("gemini " + res.status);
  const json = await res.json();
  const text = (((json.candidates || [])[0] || {}).content || {}).parts
    ? json.candidates[0].content.parts.map(p => p.text || "").join("").trim()
    : "";
  if (text.length < 80) throw new Error("gemini kosong");
  return text;
}

export const onRequestPost = async (context) => {
  const keys = getKeys(context.env);
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  if (!keys.length) {
    return new Response(JSON.stringify({ ok: false, reason: "no-keys" }), { status: 503, headers });
  }
  let body;
  try {
    body = await context.request.json();
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, reason: "bad-json" }), { status: 400, headers });
  }
  if (!body || typeof body.name !== "string" || !/^[^<>]{2,64}$/.test(body.name)) {
    return new Response(JSON.stringify({ ok: false, reason: "bad-name" }), { status: 400, headers });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(body.birth || ""))) {
    return new Response(JSON.stringify({ ok: false, reason: "bad-birth" }), { status: 400, headers });
  }
  const prompt = buildPrompt(body);
  let lastErr = null;
  for (let attempt = 0; attempt < Math.min(keys.length, 3); attempt++) {
    const key = keys[(lastKeyIndex + attempt) % keys.length];
    for (const model of MODELS) {
      try {
        const text = await callGemini(key, model, prompt);
        lastKeyIndex = (lastKeyIndex + attempt + 1) % keys.length;
        return new Response(JSON.stringify({ ok: true, text, model }), { status: 200, headers });
      } catch (e) {
        lastErr = e;
      }
    }
  }
  return new Response(JSON.stringify({ ok: false, reason: "all-keys-failed", error: String(lastErr && lastErr.message || lastErr) }), { status: 502, headers });
};

export const onRequest = async (context) => {
  if (context.request.method === "POST") return onRequestPost(context);
  return new Response(JSON.stringify({ ok: false, reason: "post-only" }), { status: 405, headers: { "Content-Type": "application/json" } });
};
