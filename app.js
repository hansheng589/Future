/* FUTURE — app.js
   Bagian 1 (TERKUNCI): kalkulator numerologi, zodiak, shio, weton, elemen, tarot.
   Bagian 2: lapisan tampilan (bab, form, kartu, ensiklopedia). */
"use strict";

/* ============================================================
   §1 KALKULATOR — TERKUNCI (jangan diubah, lihat blueprint §1)
   ============================================================ */

// Tanggal Tahun Baru Imlek 1900–2100 (MMDD, indeks = tahun − 1900).
// Dihitung dari konversi kalender lunar (lunar-javascript, ShouXing), diuji
// pada titik: 1990-01-27, 2024-02-10, 2025-01-29, 2026-02-17.
const CNY_TABLE = "0131|0219|0208|0129|0216|0204|0125|0213|0202|0122|0210|0130|0218|0206|0126|0214|0203|0123|0211|0201|0220|0208|0128|0216|0205|0124|0213|0202|0123|0210|0130|0217|0206|0126|0214|0204|0124|0211|0131|0219|0208|0127|0215|0205|0125|0213|0202|0122|0210|0129|0217|0206|0127|0214|0203|0124|0212|0131|0218|0208|0128|0215|0205|0125|0213|0202|0121|0209|0130|0217|0206|0127|0215|0203|0123|0211|0131|0218|0207|0128|0216|0205|0125|0213|0202|0220|0209|0129|0217|0206|0127|0215|0204|0123|0210|0131|0219|0207|0128|0216|0205|0124|0212|0201|0122|0209|0129|0218|0207|0126|0214|0203|0123|0210|0131|0219|0208|0128|0216|0205|0125|0212|0201|0122|0210|0129|0217|0206|0126|0213|0203|0123|0211|0131|0219|0208|0128|0215|0204|0124|0212|0201|0122|0210|0130|0217|0206|0126|0214|0202|0123|0211|0201|0219|0208|0128|0215|0204|0124|0212|0202|0121|0209|0129|0217|0205|0126|0214|0203|0123|0211|0131|0219|0207|0127|0215|0205|0124|0212|0202|0122|0209|0129|0217|0206|0126|0214|0203|0124|0210|0130|0218|0207|0127|0215|0205|0125|0212|0201|0121|0209".split("|");

const FUTURE = (typeof window !== "undefined" ? window : globalThis);
const DATA = FUTURE.FUTURE_DATA || {};

// BASE: direktori tempat app.js berada — dipakai untuk URL aset/tautan dinamis
// agar halaman tetap benar saat dibuka langsung (file://) maupun di-hosting,
// termasuk di subpath. Di Node (uji) BASE dibiarkan "./".
const BASE = (typeof document !== "undefined" && document.currentScript && document.currentScript.src || "./").replace(/[^/]*$/, "");

function digitSum(n) { let s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); } return s; }
function reduceKeepMaster(n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = digitSum(n); return n; }
function isMaster(n) { return n === 11 || n === 22 || n === 33; }

function letterValue(ch) {
  const c = ch.toLowerCase();
  if (c < "a" || c > "z") return 0;
  return ((c.charCodeAt(0) - 97) % 9) + 1; // A=1 … I=9, J=1 … R=9, S=1 … Z=8
}

// nameNumbers: Destiny (semua huruf), Soul Urge (vokal), Personality (konsonan).
// Tiap kata direduksi dulu (master 11/22/33 tidak direduksi), lalu dijumlahkan
// dan totalnya direduksi (master tetap dipertahankan).
function nameNumbers(name) {
  const words = String(name || "").trim().toLowerCase().split(/\s+/).filter(w => /[a-z]/.test(w));
  if (!words.length) return { destiny: 0, soulUrge: 0, personality: 0, words: 0 };
  let dRaw = 0, sRaw = 0, pRaw = 0, dSum = 0, sSum = 0, pSum = 0;
  for (const w of words) {
    dRaw = sRaw = pRaw = 0;
    for (const ch of w) {
      const v = letterValue(ch);
      if (!v) continue;
      dRaw += v;
      if ("aeiou".indexOf(ch) >= 0) sRaw += v; else pRaw += v;
    }
    dSum += reduceKeepMaster(dRaw);
    sSum += reduceKeepMaster(sRaw);
    pSum += reduceKeepMaster(pRaw);
  }
  return {
    destiny: reduceKeepMaster(dSum),
    soulUrge: reduceKeepMaster(sSum),
    personality: reduceKeepMaster(pSum),
    words: words.length
  };
}

// nameTarotCard: kartu Major Arcana dari Destiny.
// 4 → The Emperor, 11 → Justice, 22 → The Fool, 33 → direduksi 6 → The Lovers.
const TAROT_MAJOR_BY_NUMBER = {
  1: "the-magician", 2: "the-high-priestess", 3: "the-empress", 4: "the-emperor",
  5: "the-hierophant", 6: "the-lovers", 7: "the-chariot", 8: "strength", 9: "the-hermit"
};
function nameTarotCard(name) {
  const nums = nameNumbers(name);
  let d = nums.destiny, slug;
  if (d === 11) slug = "justice";
  else if (d === 22) slug = "the-fool";
  else if (d === 33) slug = "the-lovers";
  else { while (d > 9) d = digitSum(d); slug = TAROT_MAJOR_BY_NUMBER[d]; }
  const deck = DATA.tarot || [];
  return deck.find(c => c.slug === slug) || null;
}

// buildDeck: satu dek penuh 78 kartu RWS dari data.
function buildDeck() {
  return (DATA.tarot || []).slice();
}

// RNG deterministik (xmur3 + mulberry32) — tarot 3 kartu stabil per nama+tanggal.
function seedRandom(str) {
  let h = 1779033703 ^ String(str).length;
  for (let i = 0; i < String(str).length; i++) {
    h = Math.imul(h ^ String(str).charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// drawThree: Masa Lalu / Masa Kini / Masa Depan (bisa terbalik).
function drawThree(name, birth) {
  const deck = buildDeck();
  if (!deck.length) return [];
  const rnd = seedRandom(String(name).trim().toLowerCase() + "|" + String(birth));
  const picks = [];
  const used = new Set();
  while (picks.length < 3 && used.size < deck.length) {
    const i = Math.floor(rnd() * deck.length);
    if (used.has(i)) continue;
    used.add(i);
    picks.push({ card: deck[i], reversed: rnd() < 0.38 });
  }
  return picks;
}

// getZodiac: zodiak tropis standar.
const ZODIAC_BOUNDS = [
  { m: 1, d: 20, slug: "aquarius" }, { m: 2, d: 19, slug: "pisces" }, { m: 3, d: 21, slug: "aries" },
  { m: 4, d: 20, slug: "taurus" }, { m: 5, d: 21, slug: "gemini" }, { m: 6, d: 21, slug: "cancer" },
  { m: 7, d: 23, slug: "leo" }, { m: 8, d: 23, slug: "virgo" }, { m: 9, d: 23, slug: "libra" },
  { m: 10, d: 23, slug: "scorpio" }, { m: 11, d: 22, slug: "sagittarius" }, { m: 12, d: 22, slug: "capricorn" }
];
function getZodiac(birth) {
  const [y, m, d] = String(birth).split("-").map(Number);
  if (!m || !d) return null;
  let slug = "capricorn";
  for (const b of ZODIAC_BOUNDS) {
    if (m > b.m || (m === b.m && d >= b.d)) slug = b.slug;
  }
  // Desember 22–31 → capricorn tahun berikutnya sudah tercakup di atas (default).
  return (DATA.zodiac || []).find(z => z.slug === slug) || null;
}

// Batas tahun Imlek → tahun shio yang sebenarnya.
function cnyAdjustedYear(y, m, d) {
  const idx = y - 1900;
  if (idx < 0 || idx >= CNY_TABLE.length) return y;
  const e = CNY_TABLE[idx];
  const cm = parseInt(e.slice(0, 2), 10), cd = parseInt(e.slice(2), 10);
  if (m < cm || (m === cm && d < cd)) return y - 1;
  return y;
}

const STEMS = [
  { nama: "Jia", elemen: "Kayu", yinYang: "Yang" }, { nama: "Yi", elemen: "Kayu", yinYang: "Yin" },
  { nama: "Bing", elemen: "Api", yinYang: "Yang" }, { nama: "Ding", elemen: "Api", yinYang: "Yin" },
  { nama: "Wu", elemen: "Tanah", yinYang: "Yang" }, { nama: "Ji", elemen: "Tanah", yinYang: "Yin" },
  { nama: "Geng", elemen: "Logam", yinYang: "Yang" }, { nama: "Xin", elemen: "Logam", yinYang: "Yin" },
  { nama: "Ren", elemen: "Air", yinYang: "Yang" }, { nama: "Gui", elemen: "Air", yinYang: "Yin" }
];
const BRANCH_SLUGS = ["tikus", "kerbau", "macan", "kelinci", "naga", "ular", "kuda", "kambing", "monyet", "ayam", "anjing", "babi"];

// getShio: shio Tionghoa dengan batas Imlek sesungguhnya + kombinasi elemen 60 tahunan.
function getShio(birth) {
  const [y, m, d] = String(birth).split("-").map(Number);
  if (!y || !m || !d) return null;
  const cy = cnyAdjustedYear(y, m, d);
  const stem = STEMS[((cy - 4) % 10 + 10) % 10];
  const branchSlug = BRANCH_SLUGS[((cy - 4) % 12 + 12) % 12];
  const shio = (DATA.shio || []).find(s => s.slug === branchSlug) || null;
  if (!shio) return null;
  const kombinasi = (shio.kombinasi && shio.kombinasi[stem.elemen]) || null;
  return {
    shio, kombinasi,
    elemenNama: stem.elemen,
    yinYangStem: stem.yinYang,
    ganZhi: stem.nama + " (" + stem.elemen + " " + stem.yinYang + ")",
    tahunCina: cy,
    tahunGregorian: y
  };
}

// getWeton: hari Jawa + pasaran + neptu (jam epoch; 1 Jan 1970 = Kamis Wage).
const NEPTU_HARI = [{ n: "Minggu", v: 5 }, { n: "Senin", v: 4 }, { n: "Selasa", v: 3 }, { n: "Rabu", v: 7 }, { n: "Kamis", v: 8 }, { n: "Jumat", v: 6 }, { n: "Sabtu", v: 9 }];
const NEPTU_PASARAN = [{ n: "Legi", v: 5 }, { n: "Pahing", v: 9 }, { n: "Pon", v: 7 }, { n: "Wage", v: 4 }, { n: "Kliwon", v: 8 }];
function getWeton(birth) {
  const [y, m, d] = String(birth).split("-").map(Number);
  if (!y || !m || !d) return null;
  const ms = Date.UTC(y, m - 1, d);
  const days = Math.floor(ms / 86400000);
  const hari = NEPTU_HARI[new Date(ms).getUTCDay()];
  const pasaran = NEPTU_PASARAN[(days + 3) % 5]; // hari ke-0 (Kamis) = Wage (indeks 3)
  const neptu = hari.v + pasaran.v;
  const slug = hari.n.toLowerCase() + "-" + pasaran.n.toLowerCase();
  const entry = (DATA.weton || []).find(w => w.slug === slug) || null;
  return { hari: hari.n, pasaran: pasaran.n, neptuHari: hari.v, neptuPasaran: pasaran.v, neptu, slug, entry };
}

// getElement: elemen Feng Shui dari batang langit tahun Imlik yang disesuaikan
// (1990 → Logam; lahir 2026-02-16 → tahun Ular Kayu → elemen Kayu).
function getElement(birth) {
  const sh = getShio(birth);
  if (!sh) return null;
  const el = (DATA.elements || []).find(e => e.nama === sh.elemenNama) || null;
  return el ? Object.assign({ tahunCina: sh.tahunCina }, el) : null;
}

// tarotBridge: satu paragraf yang menyambungkan tiga kartu.
function tarotBridge(picks) {
  if (!picks || picks.length < 3) return "";
  const kw = p => (p.reversed ? p.card.keywordsReversed : p.card.keywordsUpright).split(",")[0].trim();
  const nm = p => p.card.nama;
  return "Tiga kartu ini berbicara dalam satu napas: " + nm(picks[0]) + " di posisi masa lalu (" +
    kw(picks[0]) + ") menanam benih yang tumbuh menjadi " + nm(picks[1]) + " di masa kinimu (" +
    kw(picks[1]) + ") — dan jika arah ini dijaga, " + nm(picks[2]) + " (" + kw(picks[2]) +
    ") menunggu di tikungan depan. Baca ketiganya bukan sebagai nasib yang memaksa, melainkan sebagai cermin: masa lalu menjelaskan bekal, masa kini menjelaskan posisi, dan masa depan menjelaskan kecenderungan — keputusan tetap milikmu.";
}

// calculateAll: seluruh pembacaan untuk satu nama + tanggal lahir.
function calculateAll(name, birth) {
  const nums = nameNumbers(name);
  return {
    name: String(name).trim(),
    birth: String(birth),
    numbers: nums,
    zodiac: getZodiac(birth),
    shio: getShio(birth),
    weton: getWeton(birth),
    element: getElement(birth),
    nameTarot: nameTarotCard(name),
    three: drawThree(name, birth).map((p, i) => Object.assign({ posisi: ["Masa Lalu", "Masa Kini", "Masa Depan"][i], posisiKey: ["sebagaiMasaLalu", "sebagaiMasaKini", "sebagaiMasaDepan"][i] }, p)),
    bridge: null
  };
}

// deterministicSynthesis: narasi pengganti bila AI tidak tersedia.
function deterministicSynthesis(data) {
  const z = data.zodiac, sh = data.shio, w = data.weton, el = data.element, n = data.numbers, t = data.nameTarot;
  const namaPanggilan = data.name.split(" ")[0];
  const barisZodiac = z ? (z.nama + " (" + z.elemen + ", " + z.modalitas + ")") : "rasi yang membisikkan tenang";
  const barisShio = sh && sh.shio ? (sh.shio.nama + " " + sh.elemenNama) : "shio yang tenang";
  const barisWeton = w ? (w.hari + " " + w.pasaran + " dengan neptu " + w.neptu) : "weton yang halus";
  const barisEl = el ? el.nama : "Logam";
  const master = isMaster(n.destiny) ? (" Angka master " + n.destiny + " menandai bekal yang besar — dan bekal besar selalu datang bersama tuntutan yang sama besar untuk disiplin.") : "";
  const kartu = t ? (" Nama mewarisi " + t.nama + ": " + (t.keywordsUpright.split(",")[0].trim()) + " adalah pintu masuk ceritamu.") : "";
  const shioText = (sh && sh.kombinasi) ? sh.kombinasi.teks.split(".")[0] + "." : "";
  const wetonText = (w && w.entry) ? w.entry.watak : "";
  const elTips = el ? el.tips.split(".")[0] + "." : "";
  return "Selamat datang, " + namaPanggilan + ".\n\nKamu lahir sebagai " + barisZodiac + ", di bawah naungan shio " + barisShio + ", dengan weton " + barisWeton + " — tiga tradisi yang berbeda bahasa tetapi, dalam kasusmu, saling menyambung. " + (shioText ? "Tradisi Tionghoa menyebutmu " + shioText : "") + (wetonText ? " Primbon Jawa mencatat: " + wetonText.toLowerCase() : "") + "\n\nElemen tahunmu adalah " + barisEl + " — dan Wu Xing punya catatan khusus untukmu: " + elTips + "\n\nDalam angka, namamu bergetar di Destiny " + n.destiny + " (Soul Urge " + n.soulUrge + ", Personality " + n.personality + ")." + master + kartu + "\n\nIni bukan vonis, " + namaPanggilan + " — ini cermin. Tradisi hanya menunjukkan pola; yang memilih arah tetap kamu.";
}

// fetchSynthesis: minta narasi ke api/read (Gemini); jatuh ke narasi deterministik bila gagal.
async function fetchSynthesis(data) {
  const fallback = () => ({ text: deterministicSynthesis(data), meta: "Narasi deterministik — layanan AI tidak tersedia", ai: false });
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 25000);
    const res = await fetch(BASE + "api/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({
        name: data.name,
        birth: data.birth,
        zodiac: data.zodiac ? { slug: data.zodiac.slug, nama: data.zodiac.nama, elemen: data.zodiac.elemen } : null,
        shio: data.shio ? { slug: data.shio.shio.slug, nama: data.shio.shio.nama, elemen: data.shio.elemenNama, kombinasi: data.shio.kombinasi ? data.shio.kombinasi.teks : null, ganZhi: data.shio.ganZhi } : null,
        weton: data.weton ? { hari: data.weton.hari, pasaran: data.weton.pasaran, neptu: data.weton.neptu, watak: data.weton.entry ? data.weton.entry.watak : null } : null,
        element: data.element ? { nama: data.element.nama, sifat: data.element.sifat } : null,
        numbers: data.numbers,
        nameTarot: data.nameTarot ? { slug: data.nameTarot.slug, nama: data.nameTarot.nama } : null,
        three: (data.three || []).map(p => ({ nama: p.card.nama, reversed: p.reversed, posisi: p.posisi, keywords: p.reversed ? p.card.keywordsReversed : p.card.keywordsUpright }))
      })
    });
    clearTimeout(t);
    if (!res.ok) return fallback();
    const json = await res.json();
    if (json && json.ok && typeof json.text === "string" && json.text.trim().length > 80) {
      return { text: json.text, meta: "Dirangkai oleh Gemini · " + (json.model || "gemini"), ai: true };
    }
    return fallback();
  } catch (e) {
    return fallback();
  }
}

/* (untuk uji di Node) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { nameNumbers, nameTarotCard, buildDeck, drawThree, getZodiac, getShio, getWeton, getElement, calculateAll, deterministicSynthesis, fetchSynthesis, CNY_TABLE };
}

/* ============================================================
   §2 LAPISAN TAMPILAN — bab, form, kartu, navigasi, 3D hook
   ============================================================ */
(function () {
  if (typeof document === "undefined") return;
  const $ = (id) => document.getElementById(id);
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (s, n) => String(s || "").length > n ? String(s).slice(0, n - 1) + "…" : String(s || "");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function text(el, s) { if (el) el.textContent = s == null ? "" : String(s); }

  const ELEMEN_EFEK = {
    Api: { label: "Nyala Api", desc: "Sembilan ratus partikel bara naik perlahan dengan panas yang mengalir — gairah yang hangat, tidak membakar." },
    Air: { label: "Arus Air", desc: "Sembilan ratus tetes cahaya mengalir bergelombang — kepekaan yang dalam dan intuisi yang menembus." },
    Kayu: { label: "Tumbuhan Kayu", desc: "Tujuh ratus daun cahaya melayang bertumbuh — energi awal dan visi yang terus menjulang." },
    Logam: { label: "Kilau Logam", desc: "Tujuh ratus percikan emas berkedip menajam — presisi, integritas, dan nilai yang ditempa." },
    Tanah: { label: "Debu Tanah", desc: "Enam ratus butir debu dan batu melayang tenang — kestabilan yang menopang semua yang tumbuh." }
  };

  /* ---------- Strip waktu nyata (bab 0) ---------- */
  function initRealtime() {
    const now = new Date();
    const iso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][now.getDay()];
    const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"][now.getMonth()];
    const z = getZodiac(iso);
    const sh = getShio(iso);
    const w = getWeton(iso);
    text($("rtToday"), hari + ", " + now.getDate() + " " + bulan + " " + now.getFullYear());
    text($("rtZodiac"), z ? "Matahari di " + z.nama : "");
    text($("rtShio"), sh ? "Tahun " + sh.shio.nama + " " + sh.elemenNama : "");
    text($("rtWeton"), w ? w.hari + " " + w.pasaran + " · neptu " + w.neptu : "");
  }

  /* ---------- Motion: Lenis (scroll halus, desktop) + GSAP (reveal) — CDN, fallback aman ---------- */
  let lenis = null;
  function initMotion() {
    if (RM.matches || !window.Lenis) return;
    // HP memakai snap native (scroll-snap), Lenis hanya untuk desktop ber-pointer
    if (matchMedia("(max-width: 560px)").matches || !matchMedia("(pointer: fine)").matches) return;
    try {
      lenis = new window.Lenis({ duration: 0.9, easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)) });
      if (window.gsap && window.ScrollTrigger) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    } catch (e) { lenis = null; }
  }
  function scrollToEl(el) {
    if (lenis) { lenis.scrollTo(el || 0, { duration: 0.9 }); return; }
    if (!el) { window.scrollTo({ top: 0, behavior: RM.matches ? "auto" : "smooth" }); return; }
    el.scrollIntoView({ behavior: RM.matches ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Observasi bab → pemandangan 3D + titik navigasi ---------- */
  let chapterObserver = null;
  function watchChapters() {
    const chapters = document.querySelectorAll(".chapter");
    const dots = document.querySelectorAll(".nav-dot");
    if (chapterObserver) chapterObserver.disconnect();
    chapterObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          const i = parseInt(e.target.dataset.chapter || "0", 10);
          dots.forEach((d, j) => { d.classList.toggle("active", j === i); d.setAttribute("aria-current", j === i ? "true" : "false"); });
          if (window.FUTURE3D && window.FUTURE3D.setChapter) window.FUTURE3D.setChapter(i);
        }
      }
    }, { threshold: 0.25 });
    chapters.forEach(c => chapterObserver.observe(c));
    dots.forEach((d, i) => d.addEventListener("click", (ev) => {
      ev.preventDefault();
      scrollToEl(document.querySelector('.chapter[data-chapter="' + i + '"]'));
    }));
  }

  function watchReveals(scope) {
    const els = (scope || document).querySelectorAll(".reveal");
    if (RM.matches) { els.forEach(el => el.classList.add("in")); return; }
    if (window.gsap && window.ScrollTrigger) {
      els.forEach(el => {
        if (el.dataset.gs === "1") return;
        el.dataset.gs = "1";
        el.style.transition = "none"; // GSAP yang menganimasikan; transisi CSS dimatikan agar tidak dobel
        // Jeda berjenjang (--d) ikut dipakai GSAP — tanpanya semua kartu muncul serentak.
        const dMs = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
        window.gsap.fromTo(el, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: Math.min(dMs, 260) / 1000,
          scrollTrigger: { trigger: el, start: "top 95%", once: true },
          onComplete: () => el.classList.add("in")
        });
      });
      window.ScrollTrigger.refresh();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Render hasil ---------- */
  let lastData = null;

  // siteUrl: tautan internal "/zodiak/x/" diubah jadi relatif terhadap lokasi
  // app.js (bukan root domain): BASE + "zodiak/x/index.html" — jalan di file://
  // maupun hosting mana pun. Nilai non-"/" (anchor, eksternal) diteruskan apa adanya.
  function siteUrl(href) {
    href = String(href);
    if (href.charAt(0) !== "/") return href;
    const hashAt = href.indexOf("#");
    const hash = hashAt > -1 ? href.slice(hashAt) : "";
    let p = hashAt > -1 ? href.slice(0, hashAt) : href;
    if (p === "/") p = "index.html";
    else if (p.slice(-1) === "/") p = p.slice(1) + "index.html";
    else p = p.slice(1);
    return BASE + p + hash;
  }

  function setLink(id, href, label) {
    const a = $(id);
    if (!a) return;
    a.setAttribute("href", siteUrl(href));
    a.textContent = label;
    a.classList.remove("hidden");
  }

  function renderAll(data) {
    lastData = data;
    const z = data.zodiac, sh = data.shio, w = data.weton, el = data.element, n = data.numbers, t = data.nameTarot;

    // Bab 1 — identitas (sintesis diisi deterministik dulu, Gemini menyusul)
    text($("resultName"), data.name);
    const meta = [];
    if (z) meta.push(z.nama);
    if (sh) meta.push(sh.shio.nama + " " + sh.elemenNama);
    if (w) meta.push(w.hari + " " + w.pasaran + " (neptu " + w.neptu + ")");
    if (el) meta.push("Elemen " + el.nama);
    if (n) meta.push("Destiny " + n.destiny + (isMaster(n.destiny) ? " (master)" : ""));
    if (t) meta.push(t.nama);
    text($("resultMeta"), meta.join(" · "));

    // Efek elemen
    const efek = ELEMEN_EFEK[el ? el.nama : "Logam"] || ELEMEN_EFEK.Logam;
    text($("effectLabel"), efek.label + " · " + (el ? el.nama : ""));
    text($("effectDesc"), efek.desc);

    // Helper pasang Model 3D Interaktif sejati (fallback aman ke emblem SVG 3D bila WebGL belum siap)
    function mountModel3D(container, cfg, onReady) {
      if (!container) return;
      const tryMount = (tries) => {
        if (window.FUTURE_MODELS3D && window.FUTURE_MODELS3D.mount) {
          const inst = window.FUTURE_MODELS3D.mount(container, cfg);
          if (inst && onReady) onReady(inst);
        } else if (tries > 0) {
          setTimeout(() => tryMount(tries - 1), 120);
        }
      };
      tryMount(25);
    }

    // Bab 2 — Zodiak (Model 3D lambang zodiak + efek elemen)
    const E = window.FUTURE_EMBLEMS;
    if (z) {
      const zIcon = $("zodiacIcon");
      if (zIcon) {
        if (E && E.zodiac) zIcon.innerHTML = E.zodiac(z.slug);
        else text(zIcon, z.simbol);
        mountModel3D(zIcon, { kind: "zodiac", slug: z.slug, element: z.elemen });
      }
      text($("zodiacName"), z.nama);
      text($("zodiacDates"), z.tanggal + " · " + z.elemen + " · " + z.modalitas + " · " + z.planet);
      text($("zodiacDesc"), z.kepribadian);
      setLink("zodiacLink", "/zodiak/" + z.slug + "/", "Buka ensiklopedia " + z.nama + " →");
    }

    // Bab 3 — Shio (Model 3D patung hewan shio + efek elemen Wu Xing)
    if (sh) {
      const s = sh.shio;
      const sIcon = $("shioIcon");
      if (sIcon) {
        if (E && E.shio) sIcon.innerHTML = E.shio(s.slug);
        else text(sIcon, s.cabangBumi.replace(/\s*\(.*\)/, ""));
        mountModel3D(sIcon, { kind: "shio", slug: s.slug, element: sh.elemenNama });
      }
      text($("shioName"), s.nama + " " + sh.elemenNama);
      text($("shioDates"), sh.ganZhi + " · jam " + s.jam + " · tahun " + sh.tahunCina + (sh.tahunCina !== sh.tahunGregorian ? " (lahir sebelum Imlek)" : ""));
      text($("shioDesc"), sh.kombinasi ? sh.kombinasi.teks : s.kepribadian);
      setLink("shioLink", "/shio/" + s.slug + "/", "Buka ensiklopedia Shio " + s.nama + " →");
    }

    // Bab 4 — Weton
    if (w) {
      const wIcon = $("wetonIcon");
      if (wIcon && E && E.weton) wIcon.innerHTML = E.weton(w.neptu);
      text($("wetonName"), w.hari + " " + w.pasaran);
      text($("wetonNeptu"), "Neptu " + w.neptu + " = hari " + w.hari + " (" + w.neptuHari + ") + pasaran " + w.pasaran + " (" + w.neptuPasaran + ")");
      text($("wetonDesc"), w.entry ? w.entry.watak + " " + w.entry.rezeki : "");
      setLink("wetonLink", "/weton/" + w.slug + "/", "Buka ensiklopedia " + w.hari + " " + w.pasaran + " →");
    }

    // Bab 5 — Elemen (Model 3D relik elemen + efek partikel elemen)
    if (el) {
      const eIcon = $("elementIcon");
      if (eIcon) {
        if (E && E.element) eIcon.innerHTML = E.element(el.slug);
        else text(eIcon, el.karakter);
        mountModel3D(eIcon, { kind: "element", slug: el.slug, element: el.slug });
      }
      text($("elementName"), el.nama);
      text($("elementDesc"), el.sifat);
      text($("elementCycle"), "Menghasilkan (Sheng): " + el.sheng + " · Mengendalikan (Ke): " + el.ke);
      document.documentElement.style.setProperty("--element-glow", el.warna);
      setLink("elementLink", "/elemen/#" + el.slug, "Buka ensiklopedia Wu Xing →");
    }

    // Bab 6 — Numerologi
    renderNumerologi(n);

    // Bab 7 — Tarot nama (Model 3D kartu tarot berputar 360° + efek elemen)
    if (t) {
      text($("nameTarotName"), t.nama + " · " + t.namaID + " (" + t.romawi + ")");
      text($("nameTarotDesc"), t.makna);
      text($("nameTarotDetail"), t.nama + " milik elemen " + t.elemen + ", berkorespondensi dengan " + t.astrologi + ". Kata kunci: " + t.keywordsUpright + ". " + clamp(t.cinta, 240));
      const plaque = $("nameTarotPlaque");
      if (plaque && E && E.tarotFacePlaque) plaque.innerHTML = E.tarotFacePlaque(t, false);
      const img = document.querySelector("#nameTarotCardImg");
      if (img) {
        img.classList.remove("is-missing");
        img.onload = function () { this.classList.remove("is-missing"); };
        img.onerror = function () { this.classList.add("is-missing"); };
        img.src = BASE + "assets/tarot/" + t.slug + ".webp";
        img.alt = "Kartu tarot " + t.nama + " (Rider–Waite–Smith 1909)";
        if (img.parentElement) img.parentElement.classList.remove("hidden");
      }
      if (plaque) {
        mountModel3D(plaque, { kind: "tarot", card: t, element: t.elemen || (el && el.slug) || "logam", reversed: false, startBack: false, flippable: false }, () => {
          if (plaque.parentElement) plaque.parentElement.classList.add("has-model3d");
        });
      }
      setLink("nameTarotLink", "/tarot/" + t.slug + "/", "Buka ensiklopedia " + t.nama + " →");
    }

    // Bab 8 — Tarot 3 kartu (Model 3D bisa diputar 360° + ketuk membalik)
    renderThreeCards(data.three, el ? el.slug : "logam", mountModel3D);
    text($("tarotBridge"), tarotBridge(data.three));
    if (E && E.attachTilt) E.attachTilt($("results"));
  }

  function renderNumerologi(n) {
    const E = window.FUTURE_EMBLEMS;
    const container = $("numoCards");
    const nameEl = $("numoName"), descEl = $("numoDesc"), detailEl = $("numoDetail");
    const posMeta = [
      { key: "destiny", label: "Destiny (Expression)", posisi: "sebagaiDestiny", by: "Semua huruf namamu — arah hidup dan cara kamu membangun." },
      { key: "soulUrge", label: "Soul Urge (Heart's Desire)", posisi: "sebagaiSoulUrge", by: "Huruf vokal — keinginan terdalam jiwamu." },
      { key: "personality", label: "Personality", posisi: "sebagaiPersonality", by: "Huruf konsonan — wajah yang pertama dilihat dunia." }
    ];
    const fn = (DATA.numerologi || []).find(x => x.angka === n.destiny);
    text(nameEl, n.destiny + (isMaster(n.destiny) ? " — Master Number" : "") + " · " + (fn ? fn.nama.replace(/ \(.*\)/, "") : ""));
    text(descEl, fn ? fn.makna : "");
    const detail = posMeta.slice(1).map(p => {
      const v = n[p.key];
      const d = (DATA.numerologi || []).find(x => x.angka === v);
      return p.label + ": " + v + (isMaster(v) ? " (master, tidak direduksi)" : "") + " — " + (d ? d[p.posisi] : "");
    }).join(" ");
    text(detailEl, detail);
    if (container) {
      container.innerHTML = posMeta.map((p, i) => {
        const v = n[p.key];
        const d = (DATA.numerologi || []).find(x => x.angka === v);
        const master = isMaster(v);
        const numBadge = (E && E.numerology) ? E.numerology(v, master, "sm") : String(v);
        return (
          '<div class="numo-card reveal" data-tilt="1" style="--d:' + (140 + i * 180) + 'ms">' +
            '<div class="numo-head">' +
              '<div class="numo-num" aria-hidden="true">' + numBadge + '</div>' +
              '<div>' +
                '<div class="numo-label">' + esc(p.label) + '</div>' +
                (master ? '<span class="master-tag">Master Number</span>' : "") +
              '</div>' +
            '</div>' +
            '<p class="numo-txt">' + esc(clamp(d ? d[p.posisi] : "", 300)) + '</p>' +
          '</div>'
        );
      }).join("");
    }
    setLink("numoLink", "/numerologi/", "Buka ensiklopedia Numerologi →");
  }

  function syncFlipAllLabel() {
    const btn = $("flipAllBtn");
    if (!btn) return;
    const cards = Array.from(document.querySelectorAll("#tarotRow .tarot-card"));
    const allOpen = cards.length > 0 && cards.every((c) => c.classList.contains("flipped"));
    btn.textContent = allOpen ? "Tutup semua kartu" : "Buka semua kartu";
  }

  function renderThreeCards(three, fallbackElem, mountModel3D) {
    const E = window.FUTURE_EMBLEMS;
    const row = $("tarotRow");
    if (!row || !three || !three.length) return;
    row.innerHTML = "";
    const backArt = (E && E.tarotBackOrnament) ? E.tarotBackOrnament() : '<span class="tarot-backdesain" aria-hidden="true">✦</span>';
    three.forEach((p, idx) => {
      const posisiTeks = p.card[p.posisiKey] || p.card.makna;
      const facePlaque = (E && E.tarotFacePlaque) ? E.tarotFacePlaque(p.card, p.reversed) : "";
      const card = document.createElement("article");
      card.className = "tarot-card reveal";
      card.style.setProperty("--d", (120 + idx * 180) + "ms");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-expanded", "false");
      card.setAttribute("aria-label", "Kartu " + p.posisi + ": " + p.card.nama + (p.reversed ? " (terbalik)" : "") + ". Seret untuk memutar 3D atau ketuk untuk membalik.");
      card.innerHTML =
        '<div class="tarot-stage-slot" data-tilt="1">' +
          '<div class="tarot-inner">' +
            '<div class="tarot-face tarot-front" aria-hidden="true">' +
              '<span class="tarot-posisi">' + esc(p.posisi) + '</span>' +
              '<div class="tarot-ornament-wrap">' + backArt + '</div>' +
              '<span class="tarot-hint">Ketuk untuk membalik</span>' +
            '</div>' +
            '<div class="tarot-face tarot-back">' +
              '<span class="tarot-posisi">' + esc(p.posisi) + '</span>' +
              '<div class="tarot-art-box">' +
                '<div class="tarot-art-fallback">' + facePlaque + '</div>' +
                '<img class="tarot-img' + (p.reversed ? " reversed" : "") + '" onerror="this.classList.add(\'is-missing\')" src="' + BASE + 'assets/tarot/' + esc(p.card.slug) + '.webp" width="600" height="1040" alt="Kartu ' + esc(p.card.nama) + " Rider–Waite–Smith 1909" + (p.reversed ? ", posisi terbalik" : "") + '" loading="lazy" decoding="async">' +
              '</div>' +
              '<h3 class="tarot-nama">' + esc(p.card.nama) + (p.reversed ? ' <span class="tarot-terbalik">terbalik</span>' : "") + '</h3>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="tarot-drawer">' +
          '<div class="tarot-drawer-head">' +
            '<span class="tarot-drawer-pos">' + esc(p.posisi) + '</span>' +
            '<span class="tarot-drawer-state">' + (p.reversed ? 'Posisi Terbalik ↺' : 'Posisi Tegak ✦') + '</span>' +
          '</div>' +
          '<div class="tarot-drawer-title">' + esc(p.card.nama) + (p.reversed ? ' · terbalik' : '') + '</div>' +
          '<p class="tarot-prompt">Seret kartu untuk memutar 3D, atau ketuk untuk membalik dan membaca tafsirnya.</p>' +
          '<p class="tarot-tafsir">' + esc(posisiTeks) + '</p>' +
        '</div>';

      const slot = card.querySelector(".tarot-stage-slot");
      let modelInst = null;
      if (slot && mountModel3D) {
        mountModel3D(slot, {
          kind: "tarot",
          card: p.card,
          element: p.card.elemen || fallbackElem || "logam",
          reversed: p.reversed,
          startBack: true,
          flippable: true
        }, (inst) => {
          modelInst = inst;
          // Tambahkan label posisi di atas kanvas 3D
          const pill = document.createElement("span");
          pill.className = "tarot-posisi tarot-stage-pos-pill";
          pill.textContent = p.posisi;
          slot.appendChild(pill);
          if (card.classList.contains("flipped")) inst.setFlipped(true);
        });
      }

      const setOpen = (opened) => {
        card.classList.toggle("flipped", opened);
        card.setAttribute("aria-expanded", opened ? "true" : "false");
        if (modelInst) modelInst.setFlipped(opened);
        syncFlipAllLabel();
      };
      card._setOpen = setOpen;

      const flip = () => {
        const lastDrag = slot && Number(slot.dataset.justDragged || 0);
        if (lastDrag && Date.now() - lastDrag < 260) return;
        setOpen(!card.classList.contains("flipped"));
      };
      card.addEventListener("click", flip);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!card.classList.contains("flipped")); }
      });
      row.appendChild(card);
    });
    const flipAllBtn = $("flipAllBtn");
    if (flipAllBtn && !flipAllBtn.dataset.bound) {
      flipAllBtn.dataset.bound = "1";
      flipAllBtn.addEventListener("click", () => {
        const cards = Array.from(document.querySelectorAll("#tarotRow .tarot-card"));
        const shouldOpen = !cards.every((c) => c.classList.contains("flipped"));
        cards.forEach((c) => {
          if (typeof c._setOpen === "function") c._setOpen(shouldOpen);
          else {
            c.classList.toggle("flipped", shouldOpen);
            c.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
          }
        });
        syncFlipAllLabel();
      });
    }
    syncFlipAllLabel();
  }

  /* ---------- Form & state ---------- */
  function showError(msg) {
    const el = $("formError");
    text(el, msg);
    el.classList.remove("hidden");
    el.setAttribute("role", "alert");
  }
  function clearError() { const el = $("formError"); text(el, ""); el.classList.add("hidden"); }

  function validate(name, birth) {
    if (!name || name.trim().length < 2) return "Masukkan nama lengkap persis seperti di KTP — minimal dua huruf.";
    if (!/[a-zA-Z]/.test(name)) return "Nama harus mengandung huruf.";
    if (!birth) return "Masukkan tanggal lahir.";
    const m = birth.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "Format tanggal lahir tidak valid.";
    const y = +m[1];
    if (y < 1900 || y > 2100) return "Tahun lahir harus antara 1900 dan 2100.";
    if (isNaN(new Date(birth + "T12:00:00Z").getTime())) return "Tanggal lahir tidak valid.";
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    clearError();
    const name = ($("nameInput").value || "").trim();
    const birth = $("birthInput").value || "";
    const err = validate(name, birth);
    if (err) { showError(err); $("nameInput").focus(); return; }

    const btn = $("readBtn");
    const form = $("readForm");
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    form.classList.add("loading");
    const btnText = btn.textContent;
    btn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> Membaca bintang…';
    const loadStarted = Date.now();
    let btnRestored = false;
    const restoreBtn = () => {
      if (btnRestored) return;
      btnRestored = true;
      const wait = Math.max(0, 900 - (Date.now() - loadStarted));
      setTimeout(() => {
        btn.disabled = false;
        btn.removeAttribute("aria-busy");
        form.classList.remove("loading");
        btn.textContent = btnText;
      }, wait);
    };
    const restoreTimer = setTimeout(restoreBtn, 30000);

    try {
      const data = calculateAll(name, birth);
      data.bridge = tarotBridge(data.three);
      renderAll(data);

      const synEl = $("synthesisText"), metaEl = $("synthesisMeta");
      text(synEl, deterministicSynthesis(data));
      text(metaEl, "Narasi deterministik — sedang meminta Gemini merangkai ulang…");

      const results = $("results");
      results.classList.remove("hidden");
      document.querySelectorAll("#results .chapter").forEach(c => c.classList.remove("hidden"));
      watchChapters();
      watchReveals(results); // daftarkan reveal bab 1–9 setelah terlihat
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();

      const f3d = window.FUTURE3D;
      if (f3d) {
        if (f3d.setElement && data.element) f3d.setElement(data.element.slug);
        if (f3d.setZodiac && data.zodiac) f3d.setZodiac(data.zodiac.slug);
        if (f3d.setShio && data.shio) f3d.setShio(data.shio.shio.slug);
        if (f3d.setTarot && data.nameTarot) f3d.setTarot(data.nameTarot.slug);
        if (f3d.setNumber && data.numbers) f3d.setNumber(data.numbers.destiny);
        if (f3d.setWeton && data.weton) f3d.setWeton(data.weton.neptu);
        if (f3d.setThreeTarot && data.three) f3d.setThreeTarot(data.three.map(p => p.card.slug));
      }

      const first = document.querySelector('.chapter[data-chapter="1"]');
      scrollToEl(first);

      fetchSynthesis(data).then(res => {
        if (!lastData || lastData.name !== data.name || lastData.birth !== data.birth) return;
        text(synEl, res.text);
        text(metaEl, res.meta);
      }).catch(() => { /* Gemini gagal: biarkan narasi deterministik */ })
        .finally(() => { clearTimeout(restoreTimer); restoreBtn(); });
    } catch (err) {
      showError("Terjadi kesalahan saat menghitung pembacaan. Periksa kembali nama dan tanggal lahirmu, lalu coba lagi.");
      console.error(err);
      clearTimeout(restoreTimer);
      restoreBtn();
    }
  }

  function buildShareText(d) {
    if (!d) return "";
    const parts = [d.name + " · " + d.birth];
    if (d.zodiac) parts.push("Zodiak: " + d.zodiac.nama);
    if (d.shio) parts.push("Shio: " + d.shio.shio.nama + " " + d.shio.elemenNama);
    if (d.weton) parts.push("Weton: " + d.weton.hari + " " + d.weton.pasaran + " (neptu " + d.weton.neptu + ")");
    if (d.element) parts.push("Elemen: " + d.element.nama);
    parts.push("Destiny: " + d.numbers.destiny + (isMaster(d.numbers.destiny) ? " (master)" : ""));
    if (d.nameTarot) parts.push("Kartu nama: " + d.nameTarot.nama);
    if (d.three && d.three.length) parts.push("Tarot: " + d.three.map(t => t.card.nama + (t.reversed ? " ↺" : "")).join(" · "));
    return parts.join("\n") + "\n\nDibaca di FUTURE — gescnc.eu.org";
  }

  function initShare() {
    const btn = $("shareBtn");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const shareText = buildShareText(lastData);
      if (!shareText) { showError("Jalankan pembacaan dulu, lalu salin ringkasannya."); return; }
      let ok = false;
      if (navigator.share) { try { await navigator.share({ title: "Pembacaan FUTURE — " + (lastData ? lastData.name : ""), text: shareText }); ok = true; } catch (e) { if (e && e.name === "AbortError") return; } }
      if (!ok) {
        try { await navigator.clipboard.writeText(shareText); ok = true; } catch (e) { text($("formError"), "Tidak bisa menyalin otomatis — salin manual dari ringkasan pembacaanmu."); return; }
      }
      const old = btn.textContent;
      btn.textContent = "Ringkasan tersalin ✓";
      setTimeout(() => { btn.textContent = old; }, 2200);
    });
  }

  function initAgain() {
    const btn = $("againBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      $("results").classList.add("hidden");
      document.querySelectorAll("#results .chapter").forEach(c => c.classList.add("hidden"));
      $("nameInput").value = "";
      $("birthInput").value = "";
      $("nameInput").focus();
      scrollToEl(null);
      if (window.FUTURE3D && window.FUTURE3D.setChapter) window.FUTURE3D.setChapter(0);
    });
  }

  /* Tahap 1 — Hero premium: floating label + parallax kartu (nonaktif bila reduced-motion). */
  function initHero() {
    document.querySelectorAll("#readForm .field").forEach((f) => {
      const inp = f.querySelector("input");
      if (!inp) return;
      const sync = () => f.classList.toggle("filled", inp.type === "date" || !!inp.value);
      inp.addEventListener("input", sync);
      inp.addEventListener("change", sync);
      sync();
    });
    const heroEl = document.getElementById("ch0");
    if (!heroEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    heroEl.style.setProperty("--mx", 0); heroEl.style.setProperty("--my", 0);
    /* Kemiringan tiap kartu hero (dari --tilt di CSS) dibaca sekali, lalu transform ditulis langsung
       dari JS tiap frame — lebih andal daripada mengandalkan var CSS + calc di stylesheet. */
    const heroCards = Array.from(document.querySelectorAll(".hero-card")).map((el) => {
      const tilt = parseFloat(getComputedStyle(el).getPropertyValue("--tilt")) || 0;
      return { el, tilt };
    });
    /* pointermove di WINDOW (lebih andal daripada di elemen hero — event elemen kadang tak sampai
       saat kursor bergerak cepat). */
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const apply = () => {
      cx += (tx - cx) * 0.35; cy += (ty - cy) * 0.35;
      heroEl.style.setProperty("--mx", cx.toFixed(3));
      heroEl.style.setProperty("--my", cy.toFixed(3));
      for (const { el, tilt } of heroCards) {
        el.style.transform = "rotate(" + tilt + "deg) rotateY(" + (cx * 55).toFixed(1) + "deg) rotateX(" + (-cy * 55).toFixed(1) + "deg) translate(" + (cx * 44).toFixed(1) + "px," + (cy * 44).toFixed(1) + "px)";
      }
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(apply);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(apply); };
    window.addEventListener("pointermove", (e) => {
      const r = heroEl.getBoundingClientRect();
      if (r.width < 10) return;
      tx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      ty = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      kick();
    }, { passive: true });
    document.addEventListener("mouseleave", () => { tx = 0; ty = 0; kick(); });
  }

  function init() {
    initMotion();
    initRealtime();
    watchChapters();
    watchReveals(document.getElementById("ch0")); // bab 1–9 didaftarkan setelah hasil tampil
    const form = $("readForm");
    if (form) form.addEventListener("submit", handleSubmit);
    $("nameInput").addEventListener("input", clearError);
    $("birthInput").addEventListener("input", clearError);
    initShare();
    initAgain();
    const h = location.hash.match(/^#baca=(.+)\/(\d{4}-\d{2}-\d{2})$/);
    if (h) {
      try {
        $("nameInput").value = decodeURIComponent(h[1]);
        $("birthInput").value = h[2];
      } catch (e) { /* abaikan */ }
    }
    initHero();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
