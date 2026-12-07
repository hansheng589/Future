/* FUTURE — js/emblems3d.js
   Sistem Emblem & Medali 3D Interaktif untuk semua logo dan ikon situs:
   - 12 Zodiak (astrolabe relief emas + sian)
   - 12 Shio (koin oktagonal imperial + ikon hewan geometris + segel cabang bumi)
   - 5 Elemen Wu Xing (giroskop energi 3D + kaligrafi timbul)
   - Weton Jawa (cakram Surya-Pancawara 7×5 berdimensi)
   - Numerologi (angka ekstrusi 3D berlapis + geometri sakral)
   - Ornamen & Plakat Kartu Tarot (punggung astrolabe foil + lambang suit 3D)
   - Peningkatan otomatis untuk halaman Ensiklopedia
   Menghormati prefers-reduced-motion. Tanpa gradien ungu. */
(function () {
  "use strict";

  const RM = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let uidCounter = 0;
  const uid = (p) => p + "_" + (++uidCounter);

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  /* ---------- SVG Defs bersama untuk relief 3D logam + kilau sian ---------- */
  function metalDefs(id, opts) {
    const c1 = (opts && opts.c1) || "#fff3cd";
    const c2 = (opts && opts.c2) || "#e6c278";
    const c3 = (opts && opts.c3) || "#8b6420";
    const accent = (opts && opts.accent) || "#2be4dc";
    const bg1 = (opts && opts.bg1) || "#122136";
    const bg2 = (opts && opts.bg2) || "#050b16";
    return (
      '<defs>' +
        '<linearGradient id="' + id + '_m" x1="12%" y1="6%" x2="88%" y2="94%">' +
          '<stop offset="0%" stop-color="' + c1 + '"/>' +
          '<stop offset="46%" stop-color="' + c2 + '"/>' +
          '<stop offset="100%" stop-color="' + c3 + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '_r" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + c1 + '" stop-opacity=".95"/>' +
          '<stop offset="50%" stop-color="' + accent + '" stop-opacity=".75"/>' +
          '<stop offset="100%" stop-color="' + c2 + '" stop-opacity=".95"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + id + '_bg" cx="32%" cy="24%" r="76%">' +
          '<stop offset="0%" stop-color="' + bg1 + '"/>' +
          '<stop offset="68%" stop-color="' + bg2 + '"/>' +
          '<stop offset="100%" stop-color="#02050b"/>' +
        '</radialGradient>' +
        '<radialGradient id="' + id + '_glow" cx="50%" cy="45%" r="52%">' +
          '<stop offset="0%" stop-color="' + accent + '" stop-opacity=".30"/>' +
          '<stop offset="60%" stop-color="' + c2 + '" stop-opacity=".10"/>' +
          '<stop offset="100%" stop-color="' + c2 + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<filter id="' + id + '_emboss" x="-25%" y="-25%" width="150%" height="150%">' +
          '<feDropShadow dx="0" dy="3.5" stdDeviation="2.6" flood-color="#000000" flood-opacity="0.72"/>' +
          '<feDropShadow dx="0" dy="-1" stdDeviation="0.8" flood-color="' + c1 + '" flood-opacity="0.38"/>' +
        '</filter>' +
      '</defs>'
    );
  }

  /* ---------- 12 ZODIAK: jalur geometris presisi untuk relief 3D ---------- */
  const ZODIAC_PATHS = {
    aries: '<path d="M50 74V46c0-13-7-21-16-21-7 0-12 5-12 11 0 5 3 8 7 9M50 46c0-13 7-21 16-21 7 0 12 5 12 11 0 5-3 8-7 9" fill="none" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>',
    taurus: '<path d="M27 26c2 11 11 18 23 18s21-7 23-18" fill="none" stroke-width="5.2" stroke-linecap="round"/><circle cx="50" cy="58" r="15" fill="none" stroke-width="5.2"/>',
    gemini: '<path d="M27 29c14 5 32 5 46 0M27 71c14-5 32-5 46 0M39 32v36M61 32v36" fill="none" stroke-width="5" stroke-linecap="round"/>',
    cancer: '<circle cx="34" cy="40" r="8.5" fill="none" stroke-width="4.8"/><path d="M35 31.5c16-3 31 3 39 16" fill="none" stroke-width="4.8" stroke-linecap="round"/><circle cx="66" cy="60" r="8.5" fill="none" stroke-width="4.8"/><path d="M65 68.5c-16 3-31-3-39-16" fill="none" stroke-width="4.8" stroke-linecap="round"/>',
    leo: '<circle cx="32" cy="57" r="9" fill="none" stroke-width="4.8"/><path d="M39 51c1-15 8-24 18-24 9 0 15 6 15 15 0 11-11 16-11 24 0 5 4 8 9 8 4 0 7-2 8-5" fill="none" stroke-width="4.8" stroke-linecap="round"/>',
    virgo: '<path d="M25 32v35M25 41c4-9 13-9 15 0v26M40 41c4-9 13-9 15 0v26c0 9 7 12 14 7M55 42c6-9 17-7 17 4 0 11-9 19-21 25" fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>',
    libra: '<path d="M24 68h52M24 57h14c-3-4-4-10 0-15 5-6 19-6 24 0 4 5 3 11 0 15h14" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    scorpio: '<path d="M24 32v34M24 41c4-9 13-9 15 0v25M39 41c4-9 13-9 15 0v22c0 8 7 11 14 7l7-5m-2 8l4-9-10-1" fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>',
    sagittarius: '<path d="M28 72L71 29M53 29h18v18M37 45l18 18" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    capricorn: '<path d="M25 32l11 33 11-26c4-9 15-8 15 3v16c0 9 7 13 13 10 5-2 6-9 1-13-6-4-15 1-15 12 0 7-6 11-13 10" fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>',
    aquarius: '<path d="M24 43l9-8 9 8 8-8 9 8 9-8 8 8M24 61l9-8 9 8 8-8 9 8 9-8 8 8" fill="none" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>',
    pisces: '<path d="M31 27c11 14 11 32 0 46M69 27c-11 14-11 32 0 46M25 50h50" fill="none" stroke-width="5" stroke-linecap="round"/>'
  };

  const ZODIAC_STARS = {
    aries: [[24,38],[42,27],[66,31],[75,44]],
    taurus: [[26,30],[37,43],[50,48],[68,36],[74,62]],
    gemini: [[35,26],[64,26],[37,54],[63,56],[34,74]],
    cancer: [[28,44],[49,49],[68,36],[54,68]],
    leo: [[26,48],[41,30],[58,28],[70,46],[52,66]],
    virgo: [[27,42],[44,31],[64,40],[73,58],[48,70]],
    libra: [[50,27],[31,46],[69,46],[42,68]],
    scorpio: [[28,32],[42,38],[54,50],[66,64],[74,56]],
    sagittarius: [[32,64],[48,48],[66,32],[70,56]],
    capricorn: [[28,34],[50,42],[72,38],[60,64],[38,62]],
    aquarius: [[26,42],[44,34],[60,46],[74,40],[48,66]],
    pisces: [[30,30],[70,30],[50,50],[30,70],[70,70]]
  };

  function zodiac(slug, size) {
    const key = String(slug || "taurus").toLowerCase();
    const id = uid("zd");
    const path = ZODIAC_PATHS[key] || ZODIAC_PATHS.taurus;
    const stars = (ZODIAC_STARS[key] || ZODIAC_STARS.taurus)
      .map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i === 0 ? 2.1 : 1.5) + '" fill="#8ef8f2" opacity=".82"/>')
      .join("");
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30) * Math.PI / 180;
      const x1 = (50 + Math.cos(a) * 43).toFixed(1), y1 = (50 + Math.sin(a) * 43).toFixed(1);
      const x2 = (50 + Math.cos(a) * 46.5).toFixed(1), y2 = (50 + Math.sin(a) * 46.5).toFixed(1);
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#e6c278" stroke-opacity=".55" stroke-width="1.2"/>';
    }).join("");
    const cls = size === "sm" ? "emblem-3d emblem-3d--sm emblem-3d--zodiac" : "emblem-3d emblem-3d--zodiac";
    return (
      '<span class="' + cls + '" data-tilt="1" aria-hidden="true">' +
        '<span class="emblem-halo"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, { accent: "#2be4dc" }) +
            '<circle cx="50" cy="50" r="47" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_r)" stroke-width="2.2"/>' +
            '<circle cx="50" cy="50" r="41" fill="url(#' + id + '_glow)" stroke="#2be4dc" stroke-opacity=".28" stroke-width="1" stroke-dasharray="2 4"/>' +
            ticks + stars +
            '<g stroke="url(#' + id + '_m)" filter="url(#' + id + '_emboss)">' + path + '</g>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  /* ---------- 12 SHIO: Koin Imperial Oktagonal 3D + Ikon Hewan Geometris + Segel ---------- */
  const SHIO_META = {
    tikus:   { han: "子", art: '<path d="M35 45c0-8 6-14 15-14s15 6 15 14c0 6-4 11-10 13l-5 4-5-4c-6-2-10-7-10-13z" fill="none" stroke-width="2.6"/><circle cx="34" cy="34" r="6" fill="none" stroke-width="2.4"/><circle cx="66" cy="34" r="6" fill="none" stroke-width="2.4"/>' },
    kerbau:  { han: "丑", art: '<path d="M27 32c3 11 11 16 23 16s20-5 23-16M36 47l5 17h18l5-17" fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' },
    macan:   { han: "寅", art: '<path d="M32 34l8 5h20l8-5-3 22-15 10-15-10zM43 44h14M46 50h8" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' },
    kelinci: { han: "卯", art: '<path d="M42 46c-4-11-3-21 1-23 4-1 7 8 7 18m0 0c0-10 3-19 7-18 4 2 5 12 1 23M38 52c0 8 5 13 12 13s12-5 12-13" fill="none" stroke-width="2.5" stroke-linecap="round"/>' },
    naga:    { han: "辰", art: '<path d="M28 56c5-14 16-24 28-22 8 1 12 7 9 13-3 6-13 5-13 12 0 5 6 8 14 5M34 34l8 4M60 28l-2 7" fill="none" stroke-width="2.6" stroke-linecap="round"/>' },
    ular:    { han: "巳", art: '<path d="M62 32c-12-2-20 4-18 11 2 7 18 5 18 13 0 7-11 11-24 8M62 32l6-3" fill="none" stroke-width="2.7" stroke-linecap="round"/>' },
    kuda:    { han: "午", art: '<path d="M35 63c2-14 6-26 17-32l11 7-6 9 5 16M42 38l-8 5M45 45l-9 4" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' },
    kambing: { han: "未", art: '<path d="M38 38c-7-7-14-3-12 5 1 4 5 5 8 4M62 38c7-7 14-3 12 5-1 4-5 5-8 4M39 42l5 20h12l5-20" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' },
    monyet:  { han: "申", art: '<circle cx="50" cy="46" r="14" fill="none" stroke-width="2.5"/><path d="M32 42c-4 1-5 7-1 10M68 42c4 1 5 7 1 10M43 59c3 6 11 6 14 0" fill="none" stroke-width="2.4" stroke-linecap="round"/>' },
    ayam:    { han: "酉", art: '<path d="M39 36c3-7 9-8 12-3 4-4 10-2 10 5 0 8-5 14-11 19l11 6M39 36l-7 5 7 4" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' },
    anjing:  { han: "戌", art: '<path d="M34 33l6 10h20l6-10 3 18-19 14-19-14zM45 52h10" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' },
    babi:    { han: "亥", art: '<circle cx="50" cy="48" r="16" fill="none" stroke-width="2.5"/><ellipse cx="50" cy="52" rx="7" ry="5" fill="none" stroke-width="2.2"/><path d="M35 35l6 4M65 35l-6 4" fill="none" stroke-width="2.5" stroke-linecap="round"/>' }
  };

  function shio(slug, size) {
    const key = String(slug || "kuda").toLowerCase();
    const m = SHIO_META[key] || SHIO_META.kuda;
    const id = uid("sh");
    const cls = size === "sm" ? "emblem-3d emblem-3d--sm emblem-3d--shio" : "emblem-3d emblem-3d--shio";
    return (
      '<span class="' + cls + '" data-tilt="1" aria-hidden="true">' +
        '<span class="emblem-halo emblem-halo--gold"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, { c1: "#fff2c6", c2: "#e6c278", c3: "#8f651d", accent: "#f7dc94", bg1: "#21190c", bg2: "#0a0805" }) +
            '<polygon points="31,6 69,6 94,31 94,69 69,94 31,94 6,69 6,31" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_m)" stroke-width="2.6"/>' +
            '<polygon points="34,12 66,12 88,34 88,66 66,88 34,88 12,66 12,34" fill="url(#' + id + '_glow)" stroke="#e6c278" stroke-opacity=".35" stroke-width="1"/>' +
            '<g stroke="#2be4dc" stroke-opacity=".42" transform="translate(0,-3)">' + m.art + '</g>' +
            '<text x="50" y="55" text-anchor="middle" dominant-baseline="central" font-family="serif" font-weight="700" font-size="40" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)">' + m.han + '</text>' +
            '<circle cx="50" cy="18" r="2" fill="#2be4dc"/><circle cx="50" cy="82" r="2" fill="#e6c278"/>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  /* ---------- 5 ELEMEN WU XING: Giroskop 3D + Karakter Timbul ---------- */
  const ELEM_META = {
    kayu:  { han: "木", c1: "#b9ffd0", c2: "#4ade80", c3: "#15803d", accent: "#4ade80", bg1: "#0c2419", bg2: "#050d0a",
             glyph: '<path d="M50 20c11 10 15 21 12 33-3 10-12 16-12 16s-9-6-12-16c-3-12 1-23 12-33z" fill="none" stroke-opacity=".35" stroke-width="2.2"/>' },
    api:   { han: "火", c1: "#ffe2b8", c2: "#ff7b29", c3: "#b53408", accent: "#ff7b29", bg1: "#29140a", bg2: "#0d0605",
             glyph: '<path d="M50 18c9 12 19 20 19 34a19 19 0 0 1-38 0c0-10 7-18 11-23 0 6 3 9 6 10-2-7 0-14 2-21z" fill="none" stroke-opacity=".35" stroke-width="2.2"/>' },
    tanah: { han: "土", c1: "#ffebc7", c2: "#dda96e", c3: "#855723", accent: "#dda96e", bg1: "#22190e", bg2: "#0a0806",
             glyph: '<polygon points="50,18 80,50 50,82 20,50" fill="none" stroke-opacity=".36" stroke-width="2.2"/>' },
    logam: { han: "金", c1: "#ffffff", c2: "#f5d77f", c3: "#9a7626", accent: "#f5d77f", bg1: "#1f1d14", bg2: "#090a0e",
             glyph: '<polygon points="50,17 78,33 78,67 50,83 22,67 22,33" fill="none" stroke-opacity=".38" stroke-width="2.2"/>' },
    air:   { han: "水", c1: "#d0f6ff", c2: "#38d9f5", c3: "#0c6c94", accent: "#38d9f5", bg1: "#092130", bg2: "#040a12",
             glyph: '<path d="M50 18C62 34 70 46 70 57a20 20 0 0 1-40 0c0-11 8-23 20-39z" fill="none" stroke-opacity=".36" stroke-width="2.2"/>' }
  };

  function element(slug, size) {
    const key = String(slug || "logam").toLowerCase();
    const m = ELEM_META[key] || ELEM_META.logam;
    const id = uid("el");
    const cls = size === "sm" ? "emblem-3d emblem-3d--sm emblem-3d--element" : "emblem-3d emblem-3d--element";
    return (
      '<span class="' + cls + '" data-tilt="1" style="--emblem-accent:' + m.accent + '" aria-hidden="true">' +
        '<span class="emblem-halo" style="--halo-c:' + m.accent + '"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, m) +
            '<circle cx="50" cy="50" r="46" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_m)" stroke-width="2.4"/>' +
            '<ellipse cx="50" cy="50" rx="40" ry="18" transform="rotate(-28 50 50)" fill="none" stroke="' + m.accent + '" stroke-opacity=".38" stroke-width="1.2"/>' +
            '<ellipse cx="50" cy="50" rx="40" ry="18" transform="rotate(28 50 50)" fill="none" stroke="' + m.c1 + '" stroke-opacity=".28" stroke-width="1"/>' +
            '<circle cx="50" cy="50" r="36" fill="url(#' + id + '_glow)"/>' +
            '<g stroke="' + m.accent + '">' + m.glyph + '</g>' +
            '<text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="serif" font-weight="700" font-size="40" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)">' + m.han + '</text>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  /* ---------- WETON JAWA: Cakram Surya Majapahit × Pancawara 7×5 ---------- */
  function weton(neptu, size) {
    const id = uid("wt");
    const outerNodes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      return '<circle cx="' + (50 + Math.cos(a) * 39).toFixed(1) + '" cy="' + (50 + Math.sin(a) * 39).toFixed(1) + '" r="2.7" fill="#e6c278" stroke="#060c18" stroke-width="1"/>';
    }).join("");
    const innerNodes = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      return '<circle cx="' + (50 + Math.cos(a) * 26).toFixed(1) + '" cy="' + (50 + Math.sin(a) * 26).toFixed(1) + '" r="2.2" fill="#2be4dc"/>';
    }).join("");
    const label = neptu ? String(neptu) : "⌾";
    const cls = size === "sm" ? "emblem-3d emblem-3d--sm emblem-3d--weton" : "emblem-3d emblem-3d--weton";
    return (
      '<span class="' + cls + '" data-tilt="1" aria-hidden="true">' +
        '<span class="emblem-halo"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, { c1: "#fff0c4", c2: "#dfa955", c3: "#7c5218", accent: "#2be4dc", bg1: "#181d2b", bg2: "#060b14" }) +
            '<circle cx="50" cy="50" r="46" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_m)" stroke-width="2.4"/>' +
            '<circle cx="50" cy="50" r="39" fill="none" stroke="#e6c278" stroke-opacity=".42" stroke-width="1.2"/>' +
            '<circle cx="50" cy="50" r="26" fill="url(#' + id + '_glow)" stroke="#2be4dc" stroke-opacity=".48" stroke-width="1.2" stroke-dasharray="3 3"/>' +
            '<g stroke="#e6c278" stroke-opacity=".35" fill="none" stroke-width="1.2">' +
              '<ellipse cx="50" cy="36" rx="8" ry="11"/><ellipse cx="50" cy="64" rx="8" ry="11"/>' +
              '<ellipse cx="36" cy="50" rx="11" ry="8"/><ellipse cx="64" cy="50" rx="11" ry="8"/>' +
            '</g>' +
            outerNodes + innerNodes +
            '<circle cx="50" cy="50" r="15" fill="#08111f" stroke="url(#' + id + '_m)" stroke-width="1.8"/>' +
            '<text x="50" y="51.5" text-anchor="middle" dominant-baseline="central" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="' + (neptu ? "19" : "22") + '" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)">' + esc(label) + '</text>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  /* ---------- NUMEROLOGI 3D: Angka Ekstrusi + Geometri Sakral ---------- */
  function numerology(num, isMasterNum, size) {
    const id = uid("nm");
    const n = String(num);
    const cls = "emblem-3d emblem-3d--num" + (size === "sm" ? " emblem-3d--sm" : "") + (isMasterNum ? " emblem-3d--master" : "");
    return (
      '<span class="' + cls + '" data-tilt="1" aria-hidden="true">' +
        '<span class="emblem-halo' + (isMasterNum ? " emblem-halo--cyan" : "") + '"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, isMasterNum ? { c1: "#ffffff", c2: "#7ff6ee", c3: "#128a99", accent: "#f5d77f", bg1: "#0c2533", bg2: "#050b16" } : { accent: "#2be4dc" }) +
            '<polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_r)" stroke-width="2.4"/>' +
            '<polygon points="50,14 81,32 81,68 50,86 19,68 19,32" fill="url(#' + id + '_glow)" stroke="#e6c278" stroke-opacity=".28" stroke-width="1"/>' +
            '<circle cx="50" cy="50" r="32" fill="none" stroke="#2be4dc" stroke-opacity=".25" stroke-width="1" stroke-dasharray="2 4"/>' +
            '<text x="50" y="54" text-anchor="middle" dominant-baseline="central" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="' + (n.length > 1 ? "34" : "44") + '" fill="#02050b" opacity=".8" transform="translate(2,3)">' + esc(n) + '</text>' +
            '<text x="50" y="54" text-anchor="middle" dominant-baseline="central" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="' + (n.length > 1 ? "34" : "44") + '" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)">' + esc(n) + '</text>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  /* ---------- TAROT 3D: Ornamen Punggung & Emblem Suit / Arkana ---------- */
  function tarotSuitIcon(card, size) {
    const id = uid("ts");
    const suit = (card && card.suit) ? String(card.suit).toLowerCase() : "major";
    let art = '<path d="M50 18l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" fill="url(#' + id + '_m)"/><circle cx="50" cy="44" r="7" fill="#060c18" stroke="#2be4dc" stroke-width="2"/>';
    let accent = "#2be4dc";
    if (suit.includes("wand")) {
      accent = "#ff8533";
      art = '<path d="M50 19v58M42 29l8-10 8 10M39 43l11-7 11 7M41 58l9-5 9 5" fill="none" stroke="url(#' + id + '_m)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (suit.includes("cup")) {
      accent = "#38d9f5";
      art = '<path d="M31 28h38c0 17-8 27-19 27S31 45 31 28zM50 55v18M37 73h26" fill="none" stroke="url(#' + id + '_m)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (suit.includes("sword")) {
      accent = "#7ff6ee";
      art = '<path d="M50 18v58M36 58h28M44 28l6-10 6 10" fill="none" stroke="url(#' + id + '_m)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (suit.includes("pentacle")) {
      accent = "#f5d77f";
      art = '<circle cx="50" cy="50" r="24" fill="none" stroke="url(#' + id + '_m)" stroke-width="3.6"/><polygon points="50,28 56,45 73,45 59,55 64,71 50,61 36,71 41,55 27,45 44,45" fill="none" stroke="url(#' + id + '_m)" stroke-width="2.6" stroke-linejoin="round"/>';
    }
    const cls = size === "sm" ? "emblem-3d emblem-3d--sm emblem-3d--tarot" : "emblem-3d emblem-3d--tarot";
    return (
      '<span class="' + cls + '" data-tilt="1" style="--emblem-accent:' + accent + '" aria-hidden="true">' +
        '<span class="emblem-halo" style="--halo-c:' + accent + '"></span>' +
        '<span class="emblem-plate">' +
          '<svg viewBox="0 0 100 100" class="emblem-svg">' +
            metalDefs(id, { accent: accent }) +
            '<circle cx="50" cy="50" r="46" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_r)" stroke-width="2.2"/>' +
            '<circle cx="50" cy="50" r="38" fill="url(#' + id + '_glow)" stroke="' + accent + '" stroke-opacity=".34" stroke-width="1" stroke-dasharray="3 3"/>' +
            '<g filter="url(#' + id + '_emboss)">' + art + '</g>' +
          '</svg>' +
          '<span class="emblem-sheen"></span>' +
        '</span>' +
      '</span>'
    );
  }

  function tarotBackOrnament() {
    const id = uid("tb");
    return (
      '<svg viewBox="0 0 160 220" class="tarot-ornament-svg" aria-hidden="true">' +
        metalDefs(id, { accent: "#2be4dc" }) +
        '<rect x="8" y="8" width="144" height="204" rx="10" fill="none" stroke="url(#' + id + '_m)" stroke-width="1.6" stroke-opacity=".8"/>' +
        '<rect x="16" y="16" width="128" height="188" rx="6" fill="none" stroke="#2be4dc" stroke-width="0.9" stroke-opacity=".46" stroke-dasharray="4 3"/>' +
        '<circle cx="80" cy="110" r="52" fill="url(#' + id + '_glow)" stroke="url(#' + id + '_r)" stroke-width="1.5"/>' +
        '<circle cx="80" cy="110" r="36" fill="none" stroke="#e6c278" stroke-opacity=".48" stroke-width="1" stroke-dasharray="2 4"/>' +
        '<ellipse cx="80" cy="110" rx="50" ry="18" transform="rotate(-32 80 110)" fill="none" stroke="#2be4dc" stroke-opacity=".35" stroke-width="1"/>' +
        '<ellipse cx="80" cy="110" rx="50" ry="18" transform="rotate(32 80 110)" fill="none" stroke="#e6c278" stroke-opacity=".32" stroke-width="1"/>' +
        '<polygon points="80,52 92,98 138,110 92,122 80,168 68,122 22,110 68,98" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)"/>' +
        '<circle cx="80" cy="110" r="10" fill="#060c18" stroke="#2be4dc" stroke-width="1.8"/>' +
        '<circle cx="80" cy="110" r="3.6" fill="#fff0c4"/>' +
        '<circle cx="28" cy="28" r="2.6" fill="#e6c278"/><circle cx="132" cy="28" r="2.6" fill="#e6c278"/>' +
        '<circle cx="28" cy="192" r="2.6" fill="#e6c278"/><circle cx="132" cy="192" r="2.6" fill="#e6c278"/>' +
      '</svg>'
    );
  }

  /* Plakat 3D Tarot prosedural (tampil cantik bila .webp tidak ada, tetap mendukung .webp) */
  function tarotFacePlaque(card, reversed) {
    const rom = (card && card.romawi) ? card.romawi : "✦";
    const el = (card && card.elemen) ? card.elemen : "Arkana";
    const suit = (card && card.suit) ? card.suit : "Major Arcana";
    return (
      '<div class="tarot-plaque' + (reversed ? ' is-reversed' : '') + '" aria-hidden="true">' +
        '<div class="tarot-plaque-top"><span>' + esc(rom) + '</span><span>' + esc(el) + '</span></div>' +
        '<div class="tarot-plaque-emblem">' + tarotSuitIcon(card) + '</div>' +
        '<div class="tarot-plaque-suit">' + esc(suit) + '</div>' +
      '</div>'
    );
  }

  function brandStar() {
    const id = uid("br");
    return (
      '<span class="brand-emblem-3d" aria-hidden="true">' +
        '<svg viewBox="0 0 40 40" width="26" height="26">' +
          metalDefs(id, { accent: "#2be4dc" }) +
          '<circle cx="20" cy="20" r="17" fill="url(#' + id + '_bg)" stroke="url(#' + id + '_r)" stroke-width="1.6"/>' +
          '<path d="M20 6l3.2 10.8L34 20l-10.8 3.2L20 34l-3.2-10.8L6 20l10.8-3.2z" fill="url(#' + id + '_m)" filter="url(#' + id + '_emboss)"/>' +
          '<circle cx="20" cy="20" r="2.8" fill="#2be4dc"/>' +
        '</svg>' +
      '</span>'
    );
  }

  /* ---------- Mesin Tilt 3D Interaktif (pointer hover + kilau dinamis) ---------- */
  function attachTilt(root) {
    if (RM) return;
    const scope = root || document;
    const targets = scope.querySelectorAll("[data-tilt='1'], .emblem-3d, .numo-card, .ency .card");
    targets.forEach((el) => {
      if (el.dataset.tiltBound === "1") return;
      el.dataset.tiltBound = "1";
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const maxDeg = el.classList.contains("emblem-3d") ? 18 : 9;
        const rx = ((0.5 - y) * maxDeg * 2).toFixed(2);
        const ry = ((x - 0.5) * maxDeg * 2).toFixed(2);
        el.style.setProperty("--rx", rx + "deg");
        el.style.setProperty("--ry", ry + "deg");
        el.style.setProperty("--glx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--gly", (y * 100).toFixed(1) + "%");
        el.classList.add("is-tilting");
      }, { passive: true });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
        el.classList.remove("is-tilting");
      });
    });
  }

  /* ---------- Peningkatan otomatis halaman Ensiklopedia ---------- */
  function enhanceEncyclopedia() {
    const ency = document.querySelector("main.ency");
    if (!ency) return;

    // Upgrade brand star in header
    document.querySelectorAll(".brand-star").forEach((s) => {
      if (!s.dataset.emblem) {
        s.dataset.emblem = "1";
        s.innerHTML = brandStar();
      }
    });

    const path = (location.pathname || "").toLowerCase();

    // Kartu hub /ensiklopedia/
    ency.querySelectorAll("a.card").forEach((card) => {
      if (card.dataset.e3d === "1") return;
      const href = (card.getAttribute("href") || "").toLowerCase();
      let badge = null;

      // Hub Ensiklopedia (6 kategori)
      if (/zodiak\/index\.html$|\/zodiak\/?$/.test(href)) badge = zodiac("leo", "sm");
      else if (/shio\/index\.html$|\/shio\/?$/.test(href)) badge = shio("naga", "sm");
      else if (/tarot\/index\.html$|\/tarot\/?$/.test(href)) badge = tarotSuitIcon({ suit: "major" }, "sm");
      else if (/weton\/index\.html$|\/weton\/?$/.test(href)) badge = weton("35", "sm");
      else if (/elemen\/index\.html$|\/elemen\/?$/.test(href)) badge = element("api", "sm");
      else if (/numerologi\/index\.html$|\/numerologi\/?$/.test(href)) badge = numerology(9, false, "sm");
      // Zodiak individual
      else if (href.includes("zodiak/")) {
        const m = href.match(/zodiak\/([a-z]+)/);
        if (m && ZODIAC_PATHS[m[1]]) badge = zodiac(m[1], "sm");
      }
      // Shio individual
      else if (href.includes("shio/")) {
        const m = href.match(/shio\/([a-z]+)/);
        if (m && SHIO_META[m[1]]) badge = shio(m[1], "sm");
      }
      // Numerologi anchor
      else if (href.includes("#angka-")) {
        const m = href.match(/#angka-(\d+)/);
        if (m) {
          const v = parseInt(m[1], 10);
          badge = numerology(v, v === 11 || v === 22 || v === 33, "sm");
        }
      }
      // Weton individual
      else if (href.includes("weton/")) {
        const sp = card.querySelector("span");
        const nm = sp ? sp.textContent.match(/Neptu\s+(\d+)/i) : null;
        badge = weton(nm ? nm[1] : "", "sm");
      }
      // Tarot card fallback emblem
      else if (card.classList.contains("tcard")) {
        const suit = href.includes("wands-") ? "wands" : href.includes("cups-") ? "cups" : href.includes("swords-") ? "swords" : href.includes("pentacles-") ? "pentacles" : "major";
        badge = tarotSuitIcon({ suit }, "sm");
      }

      if (badge) {
        card.dataset.e3d = "1";
        card.classList.add("card--has-emblem");
        // Hapus emoji datar/ungu duplikat di awal judul kartu saat medali 3D dipasang
        const b = card.querySelector("b");
        if (b) {
          b.textContent = b.textContent.replace(/^[\u2648-\u2653\u{1F409}\u{1F702}\u2726\u263E\u2468]\s*/u, "");
        }
        const wrap = document.createElement("div");
        wrap.className = "card-emblem-slot";
        wrap.innerHTML = badge;
        card.insertBefore(wrap, card.firstChild);
      }
    });

    // Halaman detail: tambah medali 3D besar di samping H1
    const h1 = ency.querySelector("h1");
    if (h1 && !h1.dataset.e3d) {
      let heroBadge = null;
      const zm = path.match(/\/zodiak\/([a-z]+)/);
      const sm = path.match(/\/shio\/([a-z]+)/);
      const wm = path.match(/\/weton\/([a-z-]+)/);
      const tm = path.match(/\/tarot\/([a-z0-9-]+)/);
      if (zm && ZODIAC_PATHS[zm[1]]) heroBadge = zodiac(zm[1]);
      else if (sm && SHIO_META[sm[1]]) heroBadge = shio(sm[1]);
      else if (wm && wm[1] !== "index") {
        const kv = ency.querySelector(".kv");
        const m = kv ? kv.textContent.match(/Total neptu\s*(\d+)/i) : null;
        heroBadge = weton(m ? m[1] : "");
      } else if (tm && tm[1] !== "index") {
        const s = tm[1].startsWith("wands") ? "wands" : tm[1].startsWith("cups") ? "cups" : tm[1].startsWith("swords") ? "swords" : tm[1].startsWith("pentacles") ? "pentacles" : "major";
        heroBadge = tarotSuitIcon({ suit: s });
      }
      if (heroBadge) {
        h1.dataset.e3d = "1";
        h1.textContent = h1.textContent.replace(/^[\u2648-\u2653]\s*/u, "");
        const row = document.createElement("div");
        row.className = "ency-hero-head";
        const iconBox = document.createElement("div");
        iconBox.className = "ency-hero-icon";
        iconBox.innerHTML = heroBadge;
        h1.parentNode.insertBefore(row, h1);
        row.appendChild(iconBox);
        row.appendChild(h1);
      }
    }

    // Halaman /elemen/: beri medali 3D pada tiap section (kayu, api, tanah, logam, air)
    ["kayu", "api", "tanah", "logam", "air"].forEach((slug) => {
      const sec = document.getElementById(slug);
      if (!sec || sec.dataset.e3d === "1") return;
      const h2 = sec.querySelector("h2");
      if (!h2) return;
      sec.dataset.e3d = "1";
      const row = document.createElement("div");
      row.className = "ency-sec-head";
      row.innerHTML = '<div class="ency-sec-icon">' + element(slug, "sm") + '</div>';
      h2.parentNode.insertBefore(row, h2);
      row.appendChild(h2);
    });

    // Halaman /numerologi/: beri medali angka 3D pada tiap section angka
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].forEach((num) => {
      const sec = document.getElementById("angka-" + num);
      if (!sec || sec.dataset.e3d === "1") return;
      const h2 = sec.querySelector("h2");
      if (!h2) return;
      sec.dataset.e3d = "1";
      const row = document.createElement("div");
      row.className = "ency-sec-head";
      row.innerHTML = '<div class="ency-sec-icon">' + numerology(num, num === 11 || num === 22 || num === 33, "sm") + '</div>';
      h2.parentNode.insertBefore(row, h2);
      row.appendChild(h2);
    });

    attachTilt(ency);
  }

  window.FUTURE_EMBLEMS = {
    zodiac,
    shio,
    element,
    weton,
    numerology,
    tarotSuitIcon,
    tarotBackOrnament,
    tarotFacePlaque,
    brandStar,
    attachTilt,
    enhanceEncyclopedia
  };

  if (typeof document !== "undefined") {
    const boot = () => {
      // Upgrade header brand star everywhere
      document.querySelectorAll(".brand-star").forEach((s) => {
        if (!s.dataset.emblem) {
          s.dataset.emblem = "1";
          s.innerHTML = brandStar();
        }
      });
      enhanceEncyclopedia();
      attachTilt(document);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();
