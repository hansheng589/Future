/* FUTURE — js/models3d.js
   Mesin Model 3D Interaktif Sejati (Three.js 0.170) dengan SATU WebGLRenderer bersama
   + IntersectionObserver agar super ringan di HP (60 FPS, tanpa batas konteks WebGL).
   - 12 Model 3D Hewan Shio (patung poligonal mewah emas 24K + obsidian + aksen sian)
   - 12 Model 3D Lambang Zodiak (artefak pahatan 3D penuh)
   - 5 Model 3D Relik Elemen Wu Xing (Kayu, Api, Tanah, Logam, Air)
   - Model 3D Kartu Tarot Tebal Berbingkai Emas (bisa diputar 360° + ketuk untuk membalik)
   - Efek Elemen 3D aktif di SETIAP model (Api: bara naik, Air: tetes & riak ombak,
     Kayu: daun berputar, Logam: percikan & kilau kristal, Tanah: debu & kristal amber,
     Udara: arus angin & kilau sian). Tanpa gradien ungu. Hormati prefers-reduced-motion. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const ASSET_BASE = new URL("../assets/tarot/", import.meta.url).href;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = matchMedia("(max-width: 720px)").matches || /Android|iPhone|iPad/i.test(navigator.userAgent);

/* ---------- Shared Offscreen WebGLRenderer (1 konteks untuk semua kanvas) ---------- */
let glRenderer = null;
let envTexture = null;
function getRenderer() {
  if (glRenderer) return glRenderer;
  try {
    glRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
    glRenderer.setClearColor(0x000000, 0);
    glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    glRenderer.toneMappingExposure = 1.2;
    const pmrem = new THREE.PMREMGenerator(glRenderer);
    envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  } catch (e) {
    console.warn("FUTURE_MODELS3D: WebGL tidak tersedia.", e);
    return null;
  }
  return glRenderer;
}

/* ---------- Material PBR Mewah (Emas 24K, Obsidian, Sian, & Elemen — Tanpa Ungu) ---------- */
const ELEM_PALETTE = {
  api:   { main: 0xff8433, bright: 0xffdf9e, deep: 0x6e2006, light: 0xff7a24, key: "api" },
  air:   { main: 0x2be4dc, bright: 0xb8fbff, deep: 0x073a54, light: 0x38d9f5, key: "air" },
  kayu:  { main: 0x3ad982, bright: 0xbefad4, deep: 0x0a3d22, light: 0x4ade80, key: "kayu" },
  logam: { main: 0xf0cc74, bright: 0xfff5d6, deep: 0x5c4314, light: 0xffe291, key: "logam" },
  tanah: { main: 0xd9a15b, bright: 0xf7dfba, deep: 0x4f3314, light: 0xe6b472, key: "tanah" },
  udara: { main: 0x6ce8e4, bright: 0xe2fffd, deep: 0x103c4d, light: 0x6ee7e7, key: "udara" }
};

function normElem(raw) {
  const s = String(raw || "logam").toLowerCase();
  if (s.includes("api") || s.includes("fire")) return "api";
  if (s.includes("air") || s.includes("water")) return "air";
  if (s.includes("kayu") || s.includes("wood")) return "kayu";
  if (s.includes("tanah") || s.includes("earth")) return "tanah";
  if (s.includes("udara")) return "udara";
  return "logam";
}

function makeMaterials(elemKey) {
  const pal = ELEM_PALETTE[elemKey] || ELEM_PALETTE.logam;
  return {
    gold: new THREE.MeshStandardMaterial({
      color: 0xe8c574, metalness: 0.96, roughness: 0.2, envMapIntensity: 1.65, emissive: 0x291c06
    }),
    goldDark: new THREE.MeshStandardMaterial({
      color: 0xa67c30, metalness: 0.92, roughness: 0.3, envMapIntensity: 1.35, emissive: 0x1a1204
    }),
    obsidian: new THREE.MeshStandardMaterial({
      color: 0x101c30, metalness: 0.65, roughness: 0.26, envMapIntensity: 1.4, emissive: 0x050c18
    }),
    accent: new THREE.MeshStandardMaterial({
      color: pal.main, metalness: 0.82, roughness: 0.18, envMapIntensity: 1.7, emissive: pal.deep
    }),
    gem: new THREE.MeshStandardMaterial({
      color: pal.bright, metalness: 0.25, roughness: 0.1, envMapIntensity: 2.0, emissive: pal.main, emissiveIntensity: 0.65
    }),
    pal
  };
}

/* ---------- Tekstur Partikel Bersama ---------- */
const glowTex = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const cx = cv.getContext("2d");
  const g = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.32, "rgba(255,255,255,0.65)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  cx.fillStyle = g; cx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();

const leafParticleTex = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const cx = cv.getContext("2d");
  cx.translate(32, 32); cx.rotate(0.5);
  cx.beginPath(); cx.moveTo(-24, 0); cx.quadraticCurveTo(0, -15, 24, 0); cx.quadraticCurveTo(0, 15, -24, 0);
  cx.fillStyle = "#5af0a0"; cx.fill();
  cx.strokeStyle = "#f7df99"; cx.lineWidth = 2; cx.stroke();
  return new THREE.CanvasTexture(cv);
})();

/* ---------- Helper Geometri Patung 3D ---------- */
function part(geo, mat, pos, rot, scl) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  if (scl) m.scale.set(scl[0], scl[1], scl[2]);
  return m;
}
function tube(pts, radius, mat, tubularSegs = 28, radialSegs = 10, closed = false) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed), mat);
}

/* ============================================================
   1. 12 MODEL 3D HEWAN SHIO (Patung 3D Geometri Mewah 360°)
   ============================================================ */
function buildShioModel(slug, M) {
  const g = new THREE.Group();
  const s = String(slug || "kuda").toLowerCase();
  const { gold, goldDark, obsidian, accent, gem } = M;

  // Pedestal alas cakram tipis holografik di bawah patung
  const base = part(new THREE.CylinderGeometry(1.18, 1.32, 0.14, 32), obsidian, [0, -1.22, 0]);
  const baseRim = part(new THREE.TorusGeometry(1.24, 0.045, 12, 48), gold, [0, -1.16, 0], [Math.PI / 2, 0, 0]);
  g.add(base, baseRim);

  const animal = new THREE.Group();
  animal.position.y = -0.08;

  if (s === "kuda") {
    // KUDA: tubuh atletis, leher melengkung anggun, kepala tegas, surai bergelombang, 4 kaki, ekor berkibar
    animal.add(part(new THREE.CylinderGeometry(0.42, 0.48, 1.35, 10), gold, [0, -0.05, 0], [0, 0, Math.PI / 2], [1, 1, 0.85]));
    animal.add(part(new THREE.DodecahedronGeometry(0.46, 0), gold, [0.52, 0.04, 0], [0, 0, 0], [1.05, 1, 0.88])); // dada
    animal.add(part(new THREE.DodecahedronGeometry(0.44, 0), gold, [-0.55, 0.0, 0], [0, 0, 0], [1.05, 0.96, 0.86])); // pinggul
    // Leher & kepala
    animal.add(part(new THREE.CylinderGeometry(0.24, 0.36, 0.88, 9), gold, [0.82, 0.52, 0], [0, 0, -0.42]));
    animal.add(part(new THREE.ConeGeometry(0.26, 0.78, 8), gold, [1.18, 0.86, 0], [0, 0, -1.88], [0.88, 1, 0.82])); // moncong
    animal.add(part(new THREE.DodecahedronGeometry(0.26, 0), gold, [0.96, 0.94, 0])); // tengkorak
    // Telinga lancip + mata permata
    animal.add(part(new THREE.ConeGeometry(0.08, 0.28, 6), goldDark, [0.86, 1.22, 0.12], [0.18, 0, 0.25]));
    animal.add(part(new THREE.ConeGeometry(0.08, 0.28, 6), goldDark, [0.86, 1.22, -0.12], [-0.18, 0, 0.25]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [1.08, 0.98, 0.17]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [1.08, 0.98, -0.17]));
    // Surai (crest aksen elemen)
    for (let i = 0; i < 5; i++) {
      animal.add(part(new THREE.ConeGeometry(0.11, 0.36, 5), accent, [0.76 - i * 0.11, 1.04 - i * 0.17, 0], [0, 0, 1.05 + i * 0.08]));
    }
    // 4 Kaki dinamis (satu kaki depan terangkat gagah)
    const legGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.95, 7);
    animal.add(part(legGeo, goldDark, [0.56, -0.58, 0.22], [0, 0, -0.18]));
    animal.add(part(legGeo, goldDark, [0.74, -0.44, -0.22], [0, 0, 0.55])); // kaki terangkat
    animal.add(part(legGeo, goldDark, [-0.58, -0.58, 0.22], [0, 0, 0.16]));
    animal.add(part(legGeo, goldDark, [-0.52, -0.58, -0.22], [0, 0, -0.12]));
    // Ekor berkibar
    animal.add(tube([[-0.88, 0.08, 0], [-1.25, -0.08, 0.08], [-1.42, -0.55, -0.05]], 0.11, accent));
    animal.position.x = -0.15;
  } else if (s === "naga") {
    // NAGA: tubuh ular S-melayang, tanduk bercabang, duri punggung, mutiara energi
    animal.add(tube([[-1.1, -0.6, 0.3], [-0.5, -0.7, -0.4], [0.1, -0.1, 0.45], [-0.2, 0.55, -0.2], [0.55, 0.92, 0.1]], 0.21, gold, 44, 12));
    // Kepala naga
    animal.add(part(new THREE.BoxGeometry(0.58, 0.34, 0.38), gold, [0.78, 0.92, 0.1], [0, 0, -0.12]));
    animal.add(part(new THREE.ConeGeometry(0.16, 0.42, 6), goldDark, [1.14, 0.88, 0.1], [0, 0, -Math.PI / 2]));
    // Tanduk naga & kumis
    animal.add(tube([[0.64, 1.08, 0.18], [0.42, 1.45, 0.32], [0.22, 1.56, 0.24]], 0.045, accent));
    animal.add(tube([[0.64, 1.08, -0.02], [0.42, 1.45, -0.18], [0.22, 1.56, -0.12]], 0.045, accent));
    animal.add(part(new THREE.SphereGeometry(0.065, 10, 10), gem, [0.92, 1.0, 0.28]));
    animal.add(part(new THREE.SphereGeometry(0.065, 10, 10), gem, [0.92, 1.0, -0.08]));
    // Mutiara kosmik melayang di depan mulut naga
    animal.add(part(new THREE.OctahedronGeometry(0.24, 1), gem, [1.32, 0.45, 0.15]));
    // Duri punggung
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      animal.add(part(new THREE.ConeGeometry(0.08, 0.26, 4), accent, [-0.6 + t * 1.1, -0.35 + t * 1.25, Math.sin(t * 5) * 0.25]));
    }
  } else if (s === "ular") {
    // ULAR: gulungan spiral 3D naik dengan kepala tudung kobra siaga
    const pts = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 3.6;
      const r = 0.88 - (i / 26) * 0.56;
      pts.push([Math.cos(a) * r, -0.92 + (i / 26) * 1.75, Math.sin(a) * r]);
    }
    pts.push([0.25, 1.05, 0.25], [0.65, 0.96, 0.32]);
    animal.add(tube(pts, 0.16, gold, 54, 12));
    // Tudung kobra & mata permata
    animal.add(part(new THREE.SphereGeometry(0.32, 12, 10), accent, [0.24, 0.92, 0.2], [0.2, 0.4, 0], [0.45, 1.15, 1.15]));
    animal.add(part(new THREE.ConeGeometry(0.22, 0.55, 7), gold, [0.58, 0.96, 0.3], [0, 0, -1.5]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.58, 1.04, 0.43]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.58, 1.04, 0.17]));
  } else if (s === "macan") {
    // MACAN: siluet gagah berotot, kepala lebar, telinga bulat, loreng aksen, ekor melengkung
    animal.add(part(new THREE.CylinderGeometry(0.4, 0.46, 1.38, 10), gold, [0, -0.1, 0], [0, 0, Math.PI / 2], [1, 1, 0.9]));
    animal.add(part(new THREE.DodecahedronGeometry(0.44, 0), gold, [0.76, 0.28, 0]));
    animal.add(part(new THREE.BoxGeometry(0.32, 0.24, 0.34), goldDark, [1.06, 0.16, 0])); // rahang
    animal.add(part(new THREE.SphereGeometry(0.13, 8, 8), goldDark, [0.66, 0.68, 0.24]));
    animal.add(part(new THREE.SphereGeometry(0.13, 8, 8), goldDark, [0.66, 0.68, -0.24]));
    animal.add(part(new THREE.SphereGeometry(0.06, 10, 10), gem, [1.05, 0.38, 0.2]));
    animal.add(part(new THREE.SphereGeometry(0.06, 10, 10), gem, [1.05, 0.38, -0.2]));
    // Loreng aksen 3D di punggung
    for (let i = -2; i <= 2; i++) {
      animal.add(part(new THREE.TorusGeometry(0.42, 0.04, 8, 20, Math.PI), accent, [i * 0.24, -0.05, 0], [0, Math.PI / 2, 0]));
    }
    const legGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.85, 8);
    animal.add(part(legGeo, goldDark, [0.48, -0.62, 0.24]), part(legGeo, goldDark, [0.48, -0.62, -0.24]));
    animal.add(part(legGeo, goldDark, [-0.52, -0.62, 0.24]), part(legGeo, goldDark, [-0.52, -0.62, -0.24]));
    animal.add(tube([[-0.72, -0.05, 0], [-1.18, 0.18, 0.1], [-1.35, 0.65, -0.08]], 0.08, accent));
    animal.position.x = -0.1;
  } else if (s === "kerbau") {
    // KERBAU: bahu kokoh besar + sepasang tanduk melengkung megah
    animal.add(part(new THREE.DodecahedronGeometry(0.68, 0), gold, [0.15, -0.02, 0], [0, 0, 0], [1.28, 0.96, 0.95]));
    animal.add(part(new THREE.DodecahedronGeometry(0.46, 0), goldDark, [-0.52, -0.08, 0], [0, 0, 0], [1.0, 0.9, 0.88]));
    animal.add(part(new THREE.BoxGeometry(0.56, 0.52, 0.52), gold, [0.92, 0.08, 0], [0, 0, -0.25]));
    // Tanduk kerbau lebar melengkung
    animal.add(tube([[0.86, 0.34, 0.2], [0.88, 0.54, 0.72], [1.06, 0.94, 0.62]], 0.08, accent));
    animal.add(tube([[0.86, 0.34, -0.2], [0.88, 0.54, -0.72], [1.06, 0.94, -0.62]], 0.08, accent));
    animal.add(part(new THREE.TorusGeometry(0.11, 0.03, 8, 20), gem, [1.2, -0.06, 0], [0, Math.PI / 2, 0]));
    const legGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.82, 8);
    animal.add(part(legGeo, goldDark, [0.46, -0.65, 0.28]), part(legGeo, goldDark, [0.46, -0.65, -0.28]));
    animal.add(part(legGeo, goldDark, [-0.55, -0.65, 0.26]), part(legGeo, goldDark, [-0.55, -0.65, -0.26]));
    animal.position.x = -0.15;
  } else if (s === "kelinci") {
    // KELINCI: tubuh duduk manis, telinga panjang menjulang, ekor bulat permata
    animal.add(part(new THREE.DodecahedronGeometry(0.58, 1), gold, [-0.08, -0.45, 0], [0, 0, 0], [1.08, 0.95, 0.88]));
    animal.add(part(new THREE.DodecahedronGeometry(0.38, 1), gold, [0.28, 0.28, 0]));
    animal.add(part(new THREE.CapsuleGeometry(0.1, 0.76, 6, 10), gold, [0.16, 0.95, 0.17], [0.14, 0, 0.16]));
    animal.add(part(new THREE.CapsuleGeometry(0.1, 0.76, 6, 10), accent, [0.16, 0.95, -0.17], [-0.14, 0, 0.16]));
    animal.add(part(new THREE.SphereGeometry(0.06, 10, 10), gem, [0.56, 0.36, 0.2]));
    animal.add(part(new THREE.SphereGeometry(0.06, 10, 10), gem, [0.56, 0.36, -0.2]));
    animal.add(part(new THREE.DodecahedronGeometry(0.22, 0), gem, [-0.68, -0.68, 0])); // ekor bundar
    animal.add(part(new THREE.CapsuleGeometry(0.12, 0.34, 6, 8), goldDark, [0.32, -0.92, 0.22], [0, 0, Math.PI / 2]));
    animal.add(part(new THREE.CapsuleGeometry(0.12, 0.34, 6, 8), goldDark, [0.32, -0.92, -0.22], [0, 0, Math.PI / 2]));
  } else if (s === "tikus") {
    // TIKUS: tubuh lincah, moncong lancip, telinga bundar besar, ekor panjang melengkung
    animal.add(part(new THREE.DodecahedronGeometry(0.52, 1), gold, [-0.1, -0.52, 0], [0, 0, 0], [1.22, 0.86, 0.88]));
    animal.add(part(new THREE.ConeGeometry(0.34, 0.76, 9), gold, [0.68, -0.4, 0], [0, 0, -Math.PI / 2]));
    animal.add(part(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 18), accent, [0.34, 0.06, 0.28], [Math.PI / 2, 0.2, 0]));
    animal.add(part(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 18), accent, [0.34, 0.06, -0.28], [Math.PI / 2, -0.2, 0]));
    animal.add(part(new THREE.SphereGeometry(0.06, 10, 10), gem, [1.05, -0.4, 0])); // ujung hidung permata
    animal.add(tube([[-0.68, -0.62, 0], [-1.18, -0.42, 0.35], [-1.05, 0.25, -0.25], [-0.55, 0.55, -0.45]], 0.055, goldDark));
  } else if (s === "kambing") {
    // KAMBING: tanduk melengkung ke belakang, janggut lancip, postur tegak anggun
    animal.add(part(new THREE.CylinderGeometry(0.38, 0.42, 1.2, 10), gold, [0, -0.1, 0], [0, 0, Math.PI / 2], [1, 1, 0.85]));
    animal.add(part(new THREE.CylinderGeometry(0.2, 0.28, 0.72, 9), gold, [0.64, 0.38, 0], [0, 0, -0.35]));
    animal.add(part(new THREE.ConeGeometry(0.24, 0.65, 8), gold, [0.98, 0.66, 0], [0, 0, -1.8]));
    animal.add(part(new THREE.ConeGeometry(0.09, 0.34, 6), accent, [1.02, 0.34, 0], [0, 0, Math.PI])); // janggut
    animal.add(tube([[0.74, 0.86, 0.14], [0.42, 1.25, 0.34], [-0.08, 1.15, 0.38]], 0.065, accent));
    animal.add(tube([[0.74, 0.86, -0.14], [0.42, 1.25, -0.34], [-0.08, 1.15, -0.38]], 0.065, accent));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.94, 0.74, 0.16]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.94, 0.74, -0.16]));
    const legGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.9, 7);
    animal.add(part(legGeo, goldDark, [0.44, -0.62, 0.2]), part(legGeo, goldDark, [0.44, -0.62, -0.2]));
    animal.add(part(legGeo, goldDark, [-0.46, -0.62, 0.2]), part(legGeo, goldDark, [-0.46, -0.62, -0.2]));
    animal.position.x = -0.12;
  } else if (s === "monyet") {
    // MONYET: postur duduk lincah, kepala bulat dengan telinga lebar, ekor spiral panjang ke atas
    animal.add(part(new THREE.CapsuleGeometry(0.36, 0.56, 8, 12), gold, [0, -0.32, 0], [0, 0, 0.15]));
    animal.add(part(new THREE.DodecahedronGeometry(0.38, 1), gold, [0.12, 0.5, 0]));
    animal.add(part(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14), accent, [0.06, 0.54, 0.38], [Math.PI / 2, 0, 0]));
    animal.add(part(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14), accent, [0.06, 0.54, -0.38], [Math.PI / 2, 0, 0]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.42, 0.56, 0.15]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.42, 0.56, -0.15]));
    animal.add(tube([[0.22, 0.08, 0.3], [0.58, -0.15, 0.34], [0.76, 0.18, 0.18]], 0.085, goldDark));
    animal.add(tube([[0.22, 0.08, -0.3], [0.58, -0.15, -0.34], [0.76, 0.18, -0.18]], 0.085, goldDark));
    animal.add(tube([[-0.32, -0.68, 0], [-0.92, -0.35, 0.12], [-1.05, 0.45, -0.12], [-0.62, 0.98, 0.1], [-0.36, 0.72, 0.15]], 0.065, accent));
  } else if (s === "ayam") {
    // AYAM JANTAN: jengger mahkota megah, dada busung, ekor kipas melengkung mewah
    animal.add(part(new THREE.DodecahedronGeometry(0.52, 1), gold, [0, -0.22, 0], [0, 0, 0], [1.15, 0.92, 0.85]));
    animal.add(part(new THREE.CylinderGeometry(0.18, 0.3, 0.76, 9), gold, [0.42, 0.36, 0], [0, 0, -0.25]));
    animal.add(part(new THREE.SphereGeometry(0.24, 10, 10), gold, [0.58, 0.78, 0]));
    animal.add(part(new THREE.ConeGeometry(0.1, 0.32, 5), gem, [0.88, 0.74, 0], [0, 0, -Math.PI / 2])); // paruh
    // Jengger mahkota
    for (let i = 0; i < 3; i++) {
      animal.add(part(new THREE.ConeGeometry(0.08, 0.28, 5), accent, [0.56 - i * 0.1, 1.06 - i * 0.03, 0], [0, 0, 0.15 * i]));
    }
    // Ekor kipas 4 helai melengkung
    for (let i = 0; i < 4; i++) {
      const spread = (i - 1.5) * 0.14;
      animal.add(tube([[-0.42, 0.02, spread], [-0.95, 0.62 + i * 0.06, spread * 1.4], [-1.32, 0.25, spread * 1.8]], 0.065, i % 2 === 0 ? accent : gold));
    }
    const legGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.65, 6);
    animal.add(part(legGeo, goldDark, [0.08, -0.82, 0.18]), part(legGeo, goldDark, [0.08, -0.82, -0.18]));
  } else if (s === "anjing") {
    // ANJING: siluet tegap setia, telinga berdiri sigap, dada tegas, ekor terangkat
    animal.add(part(new THREE.CylinderGeometry(0.36, 0.44, 1.24, 10), gold, [0, -0.12, 0], [0, 0, Math.PI / 2], [1, 1, 0.88]));
    animal.add(part(new THREE.CylinderGeometry(0.22, 0.3, 0.62, 9), gold, [0.58, 0.34, 0], [0, 0, -0.32]));
    animal.add(part(new THREE.DodecahedronGeometry(0.32, 0), gold, [0.76, 0.68, 0]));
    animal.add(part(new THREE.BoxGeometry(0.42, 0.22, 0.24), goldDark, [1.06, 0.62, 0]));
    animal.add(part(new THREE.ConeGeometry(0.1, 0.34, 5), accent, [0.66, 1.04, 0.17], [0.1, 0, 0.12]));
    animal.add(part(new THREE.ConeGeometry(0.1, 0.34, 5), accent, [0.66, 1.04, -0.17], [-0.1, 0, 0.12]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.95, 0.74, 0.16]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [0.95, 0.74, -0.16]));
    const legGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.88, 7);
    animal.add(part(legGeo, goldDark, [0.46, -0.62, 0.22]), part(legGeo, goldDark, [0.46, -0.62, -0.22]));
    animal.add(part(legGeo, goldDark, [-0.5, -0.62, 0.22]), part(legGeo, goldDark, [-0.5, -0.62, -0.22]));
    animal.add(tube([[-0.64, 0.02, 0], [-0.98, 0.32, 0], [-0.95, 0.72, 0]], 0.08, accent));
    animal.position.x = -0.12;
  } else {
    // BABI: bentuk geometris makmur membulat, moncong cakram khas, telinga segitiga, ekor keriting
    animal.add(part(new THREE.DodecahedronGeometry(0.68, 1), gold, [-0.04, -0.18, 0], [0, 0, 0], [1.26, 0.94, 0.96]));
    animal.add(part(new THREE.DodecahedronGeometry(0.44, 1), gold, [0.76, -0.04, 0]));
    animal.add(part(new THREE.CylinderGeometry(0.22, 0.25, 0.22, 14), accent, [1.18, -0.08, 0], [0, 0, Math.PI / 2]));
    animal.add(part(new THREE.ConeGeometry(0.14, 0.3, 5), goldDark, [0.7, 0.42, 0.24], [0.35, 0, -0.35]));
    animal.add(part(new THREE.ConeGeometry(0.14, 0.3, 5), goldDark, [0.7, 0.42, -0.24], [-0.35, 0, -0.35]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [1.02, 0.12, 0.22]));
    animal.add(part(new THREE.SphereGeometry(0.055, 10, 10), gem, [1.02, 0.12, -0.22]));
    const legGeo = new THREE.CylinderGeometry(0.12, 0.13, 0.56, 8);
    animal.add(part(legGeo, goldDark, [0.42, -0.78, 0.28]), part(legGeo, goldDark, [0.42, -0.78, -0.28]));
    animal.add(part(legGeo, goldDark, [-0.46, -0.78, 0.28]), part(legGeo, goldDark, [-0.46, -0.78, -0.28]));
    animal.add(tube([[-0.84, -0.1, 0], [-1.08, 0.05, 0.12], [-0.98, 0.2, -0.08], [-1.14, 0.24, 0.05]], 0.055, accent));
    animal.position.x = -0.1;
  }

  g.add(animal);
  return g;
}

/* ============================================================
   2. 12 MODEL 3D LAMBANG ZODIAK (Artefak 3D Pahatan Penuh)
   ============================================================ */
function buildZodiacModel(slug, M) {
  const g = new THREE.Group();
  const s = String(slug || "taurus").toLowerCase();
  const { gold, goldDark, accent, gem } = M;

  // Cincin astrolabe luar tipis sebagai bingkai 3D
  const outerRing = part(new THREE.TorusGeometry(1.38, 0.04, 12, 64), goldDark);
  const innerRing = part(new THREE.TorusGeometry(1.24, 0.025, 10, 56), accent, [0, 0, 0], [0.45, 0.25, 0]);
  g.add(outerRing, innerRing);
  g.userData.extraRings = [outerRing, innerRing];

  const sym = new THREE.Group();

  if (s === "aries") {
    sym.add(tube([[0, -0.85, 0], [0, 0.15, 0], [-0.32, 0.72, 0.12], [-0.82, 0.72, 0.05], [-0.9, 0.25, -0.08]], 0.11, gold));
    sym.add(tube([[0, -0.85, 0], [0, 0.15, 0], [0.32, 0.72, -0.12], [0.82, 0.72, -0.05], [0.9, 0.25, 0.08]], 0.11, gold));
    sym.add(part(new THREE.OctahedronGeometry(0.18, 0), gem, [0, 0.12, 0]));
  } else if (s === "taurus") {
    // Banteng: cincin emas 3D tebal + sepasang tanduk melengkung elegan + permata inti
    sym.add(part(new THREE.TorusGeometry(0.52, 0.13, 18, 48), gold, [0, -0.26, 0]));
    sym.add(tube([[-0.88, 0.85, 0.06], [-0.54, 0.34, 0], [0, 0.22, 0], [0.54, 0.34, 0], [0.88, 0.85, -0.06]], 0.12, gold));
    sym.add(part(new THREE.OctahedronGeometry(0.22, 0), gem, [0, -0.26, 0]));
  } else if (s === "gemini") {
    sym.add(part(new THREE.CylinderGeometry(0.1, 0.1, 1.32, 12), gold, [-0.36, 0, 0]));
    sym.add(part(new THREE.CylinderGeometry(0.1, 0.1, 1.32, 12), gold, [0.36, 0, 0]));
    sym.add(tube([[-0.85, 0.76, 0], [0, 0.56, 0.08], [0.85, 0.76, 0]], 0.095, accent));
    sym.add(tube([[-0.85, -0.76, 0], [0, -0.56, -0.08], [0.85, -0.76, 0]], 0.095, accent));
    sym.add(part(new THREE.OctahedronGeometry(0.16, 0), gem, [0, 0, 0]));
  } else if (s === "cancer") {
    sym.add(part(new THREE.TorusGeometry(0.28, 0.09, 14, 32), gold, [-0.46, 0.28, 0.08]));
    sym.add(tube([[-0.42, 0.56, 0.08], [0.22, 0.62, 0.04], [0.86, 0.12, -0.06]], 0.09, gold));
    sym.add(part(new THREE.TorusGeometry(0.28, 0.09, 14, 32), accent, [0.46, -0.28, -0.08]));
    sym.add(tube([[0.42, -0.56, -0.08], [-0.22, -0.62, -0.04], [-0.86, -0.12, 0.06]], 0.09, accent));
    sym.add(part(new THREE.SphereGeometry(0.14, 14, 14), gem, [0, 0, 0]));
  } else if (s === "leo") {
    sym.add(part(new THREE.TorusGeometry(0.32, 0.1, 16, 36), gold, [-0.48, -0.18, 0.06]));
    sym.add(tube([[-0.22, 0.05, 0.06], [0.04, 0.72, 0.1], [0.58, 0.74, 0], [0.7, 0.18, -0.08], [0.35, -0.42, 0], [0.76, -0.72, 0.12]], 0.105, gold));
    sym.add(part(new THREE.OctahedronGeometry(0.18, 0), gem, [-0.48, -0.18, 0.06]));
  } else if (s === "virgo") {
    sym.add(tube([[-0.76, -0.62, 0], [-0.76, 0.52, 0], [-0.36, 0.62, 0.06], [-0.24, -0.58, 0]], 0.09, gold));
    sym.add(tube([[-0.24, 0.42, 0], [0.16, 0.62, 0.08], [0.28, -0.55, 0], [0.68, -0.75, 0.1]], 0.09, gold));
    sym.add(tube([[0.28, 0.38, 0], [0.78, 0.48, 0.12], [0.74, -0.16, 0], [0.06, -0.72, -0.08]], 0.085, accent));
    sym.add(part(new THREE.OctahedronGeometry(0.15, 0), gem, [0.76, 0.25, 0.12]));
  } else if (s === "libra") {
    // Timbangan 3D berimbang dengan dua piringan gantung
    sym.add(part(new THREE.CylinderGeometry(0.08, 0.08, 1.68, 12), gold, [0, -0.58, 0], [0, 0, Math.PI / 2]));
    sym.add(part(new THREE.CylinderGeometry(0.075, 0.075, 1.62, 12), gold, [0, 0.02, 0], [0, 0, Math.PI / 2]));
    sym.add(part(new THREE.TorusGeometry(0.42, 0.09, 14, 36, Math.PI), accent, [0, 0.02, 0]));
    sym.add(part(new THREE.ConeGeometry(0.24, 0.14, 16), goldDark, [-0.72, -0.26, 0], [Math.PI, 0, 0]));
    sym.add(part(new THREE.ConeGeometry(0.24, 0.14, 16), goldDark, [0.72, -0.26, 0], [Math.PI, 0, 0]));
    sym.add(part(new THREE.OctahedronGeometry(0.18, 0), gem, [0, 0.44, 0]));
  } else if (s === "scorpio") {
    sym.add(tube([[-0.76, -0.52, 0], [-0.76, 0.56, 0], [-0.38, 0.6, 0.06], [-0.26, -0.5, 0]], 0.09, gold));
    sym.add(tube([[-0.26, 0.42, 0], [0.12, 0.6, 0.06], [0.24, -0.52, 0], [0.68, -0.64, 0.08], [0.92, -0.22, 0.1]], 0.09, gold));
    sym.add(part(new THREE.ConeGeometry(0.18, 0.42, 5), accent, [0.98, -0.08, 0.1], [0, 0, -0.45])); // sengat
    sym.add(part(new THREE.OctahedronGeometry(0.14, 0), gem, [1.04, 0.06, 0.1]));
  } else if (s === "sagittarius") {
    // Panah 3D diagonal + busur terentang
    sym.add(part(new THREE.CylinderGeometry(0.08, 0.08, 1.75, 12), gold, [0, 0, 0], [0, 0, -Math.PI / 4]));
    sym.add(part(new THREE.ConeGeometry(0.24, 0.5, 6), accent, [0.68, 0.68, 0], [0, 0, -Math.PI / 4]));
    sym.add(tube([[-0.42, 0.35, 0.08], [0.08, 0.08, 0.16], [0.35, -0.42, 0.08]], 0.08, goldDark));
    sym.add(part(new THREE.OctahedronGeometry(0.16, 0), gem, [-0.62, -0.62, 0]));
  } else if (s === "capricorn") {
    sym.add(tube([[-0.78, 0.58, 0], [-0.4, -0.58, 0.08], [0.02, 0.48, 0], [0.34, 0.48, 0], [0.38, -0.46, -0.06], [0.82, -0.28, 0.12], [0.58, 0.12, 0.14], [0.16, -0.32, 0.08], [0.46, -0.78, -0.06]], 0.09, gold, 44));
    sym.add(part(new THREE.OctahedronGeometry(0.16, 0), gem, [0.62, -0.1, 0.12]));
  } else if (s === "aquarius") {
    const wave = (yOff, mat) => tube([[-0.88, yOff, 0], [-0.52, yOff + 0.24, 0.12], [-0.18, yOff - 0.18, -0.1], [0.18, yOff + 0.24, 0.12], [0.52, yOff - 0.18, -0.1], [0.88, yOff + 0.1, 0]], 0.095, mat);
    sym.add(wave(0.32, gold), wave(-0.32, accent));
    sym.add(part(new THREE.OctahedronGeometry(0.16, 0), gem, [0, 0, 0.15]));
  } else {
    // PISCES: dua busur ikan kembar mengorbit jembatan tengah
    sym.add(tube([[-0.68, 0.78, 0.08], [-0.3, 0, 0.14], [-0.68, -0.78, 0.08]], 0.1, gold));
    sym.add(tube([[0.68, 0.78, -0.08], [0.3, 0, -0.14], [0.68, -0.78, -0.08]], 0.1, accent));
    sym.add(part(new THREE.CylinderGeometry(0.075, 0.075, 1.38, 12), goldDark, [0, 0, 0], [0, 0, Math.PI / 2]));
    sym.add(part(new THREE.OctahedronGeometry(0.18, 0), gem, [0, 0, 0]));
  }

  g.add(sym);
  return g;
}

/* ============================================================
   3. 5 MODEL 3D RELIK ELEMEN WU XING (Kayu, Api, Tanah, Logam, Air)
   ============================================================ */
function buildElementModel(slug, M) {
  const g = new THREE.Group();
  const s = normElem(slug);
  const { gold, goldDark, accent, gem } = M;

  const gyroA = part(new THREE.TorusGeometry(1.32, 0.04, 12, 60), gold, [0, 0, 0], [0.55, 0.2, 0]);
  const gyroB = part(new THREE.TorusGeometry(1.12, 0.032, 10, 52), accent, [0, 0, 0], [-0.6, 0.35, 0.2]);
  g.add(gyroA, gyroB);
  g.userData.extraRings = [gyroA, gyroB];

  if (s === "api") {
    // Relik Api: lidah api 3D spiral tiga lapis + inti matahari menyala
    g.add(part(new THREE.OctahedronGeometry(0.42, 1), gem, [0, -0.12, 0]));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      g.add(tube([
        [Math.cos(a) * 0.48, -0.72, Math.sin(a) * 0.48],
        [Math.cos(a + 0.8) * 0.56, 0.05, Math.sin(a + 0.8) * 0.56],
        [Math.cos(a + 1.5) * 0.18, 0.92, Math.sin(a + 1.5) * 0.18]
      ], 0.11, i === 0 ? gold : accent));
    }
  } else if (s === "air") {
    // Relik Air: tetesan air 3D pahatan + 3 cincin gelombang konsentris
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const r = Math.sin(t * Math.PI) * 0.62 * (1 - t * 0.42);
      pts.push(new THREE.Vector2(Math.max(0.01, r), -0.72 + t * 1.62));
    }
    g.add(part(new THREE.LatheGeometry(pts, 28), accent, [0, 0.05, 0]));
    g.add(part(new THREE.OctahedronGeometry(0.24, 1), gem, [0, -0.15, 0]));
    g.add(part(new THREE.TorusGeometry(0.88, 0.035, 10, 48), gem, [0, -0.78, 0], [Math.PI / 2, 0, 0]));
  } else if (s === "kayu") {
    // Relik Kayu: tunas heliks zamrud & emas tumbuh ke atas
    g.add(tube([[0, -0.95, 0], [0.1, -0.2, 0.08], [-0.08, 0.45, -0.06], [0, 1.0, 0]], 0.11, gold));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const leaf = part(new THREE.OctahedronGeometry(0.36, 0), i % 2 === 0 ? accent : gem,
        [Math.cos(a) * 0.46, -0.25 + i * 0.34, Math.sin(a) * 0.46],
        [0.4, a, 0.5], [1.45, 0.48, 0.26]);
      g.add(leaf);
    }
  } else if (s === "logam") {
    // Relik Logam: bintang oktahedron emas murni ditempa + cincin presisi
    g.add(part(new THREE.OctahedronGeometry(0.76, 0), gold));
    g.add(part(new THREE.OctahedronGeometry(0.76, 0), goldDark, [0, 0, 0], [0, Math.PI / 4, Math.PI / 4]));
    g.add(part(new THREE.IcosahedronGeometry(0.36, 0), gem));
  } else {
    // Relik Tanah: gugus kristal monolit heksagonal amber & emas
    g.add(part(new THREE.CylinderGeometry(0.22, 0.34, 1.48, 6), gold, [0, 0.05, 0]));
    g.add(part(new THREE.CylinderGeometry(0.14, 0.24, 0.96, 6), accent, [0.46, -0.24, 0.18], [0.12, 0.4, -0.28]));
    g.add(part(new THREE.CylinderGeometry(0.13, 0.22, 0.88, 6), goldDark, [-0.46, -0.28, -0.15], [-0.15, 0.2, 0.3]));
    g.add(part(new THREE.OctahedronGeometry(0.24, 0), gem, [0, 0.92, 0]));
  }
  return g;
}

/* ============================================================
   4. MODEL 3D KARTU TAROT SEJATI (Tebal, Berbingkai Emas, 360° + Flip)
   ============================================================ */
function buildTarotCanvasTex(card, side, elemPal) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 840;
  const cx = cv.getContext("2d");
  const bg = cx.createLinearGradient(0, 0, 512, 840);
  bg.addColorStop(0, "#10213d"); bg.addColorStop(0.55, "#071122"); bg.addColorStop(1, "#040812");
  cx.fillStyle = bg; cx.fillRect(0, 0, 512, 840);

  const acHex = "#" + elemPal.main.toString(16).padStart(6, "0");
  const rg = cx.createRadialGradient(256, 400, 24, 256, 400, 340);
  rg.addColorStop(0, acHex + "44"); rg.addColorStop(0.55, "rgba(230,194,120,0.14)"); rg.addColorStop(1, "rgba(4,8,18,0)");
  cx.fillStyle = rg; cx.fillRect(0, 0, 512, 840);

  // Bingkai emas & sian
  cx.strokeStyle = "#e8c574"; cx.lineWidth = 8; cx.strokeRect(20, 20, 472, 800);
  cx.strokeStyle = acHex; cx.lineWidth = 2.5; cx.strokeRect(36, 36, 440, 768);

  if (side === "back") {
    // Punggung astrolabe holografik
    cx.save(); cx.translate(256, 420);
    cx.strokeStyle = "#e8c574"; cx.lineWidth = 3;
    cx.beginPath(); cx.arc(0, 0, 152, 0, Math.PI * 2); cx.stroke();
    cx.strokeStyle = acHex; cx.setLineDash([8, 10]); cx.lineWidth = 2;
    cx.beginPath(); cx.arc(0, 0, 118, 0, Math.PI * 2); cx.stroke();
    cx.setLineDash([]);
    cx.save(); cx.rotate(0.52); cx.beginPath(); cx.ellipse(0, 0, 156, 52, 0, 0, Math.PI * 2); cx.stroke(); cx.restore();
    cx.save(); cx.rotate(-0.52); cx.beginPath(); cx.ellipse(0, 0, 156, 52, 0, 0, Math.PI * 2); cx.stroke(); cx.restore();
    // Bintang 8-ujung timbul
    cx.fillStyle = "#f7e0a6"; cx.shadowColor = "#e8c574"; cx.shadowBlur = 24;
    cx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, r = i % 2 === 0 ? 96 : 26;
      if (i === 0) cx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else cx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    cx.closePath(); cx.fill(); cx.shadowBlur = 0;
    cx.fillStyle = "#06101f"; cx.beginPath(); cx.arc(0, 0, 22, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = acHex; cx.lineWidth = 4; cx.stroke();
    cx.restore();
    cx.fillStyle = "#f7e0a6"; cx.font = "700 24px Georgia, serif"; cx.textAlign = "center";
    cx.fillText("✦   FUTURE   ✦", 256, 92);
    cx.fillText("✦   ARCANA   ✦", 256, 766);
  } else {
    // Wajah prosedural kolektor (diganti otomatis bila .webp tersedia)
    const rom = (card && card.romawi) ? card.romawi : "✦";
    const nm = (card && card.nama) ? card.nama : "Tarot";
    const el = (card && card.elemen) ? card.elemen.toUpperCase() : "ARCANA";
    const suit = (card && card.suit) ? card.suit.toUpperCase() : "MAJOR ARCANA";
    cx.fillStyle = acHex; cx.font = "700 28px Georgia, serif"; cx.textAlign = "left"; cx.fillText(rom, 58, 86);
    cx.textAlign = "right"; cx.fillText(el, 454, 86);
    // Lingkaran tengah tempat ornamen 3D mengambang
    cx.save(); cx.translate(256, 390);
    cx.strokeStyle = "#e8c574"; cx.lineWidth = 3;
    cx.beginPath(); cx.arc(0, 0, 140, 0, Math.PI * 2); cx.stroke();
    cx.strokeStyle = acHex; cx.lineWidth = 2; cx.setLineDash([6, 8]);
    cx.beginPath(); cx.arc(0, 0, 114, 0, Math.PI * 2); cx.stroke();
    cx.setLineDash([]);
    cx.restore();
    // Nama kartu di bawah
    cx.fillStyle = "#f8e6b8"; cx.font = "700 34px Georgia, serif"; cx.textAlign = "center";
    cx.fillText(nm.toUpperCase(), 256, 688, 410);
    cx.fillStyle = acHex; cx.font = "600 20px sans-serif";
    cx.fillText(suit, 256, 738);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildTarotCardModel(card, reversed, M) {
  const g = new THREE.Group();
  const { gold, goldDark, accent, gem, pal } = M;

  const frontTex = buildTarotCanvasTex(card, "front", pal);
  const backTex = buildTarotCanvasTex(card, "back", pal);

  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, metalness: 0.35, roughness: 0.28, envMapIntensity: 1.2 });
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.45, roughness: 0.24, envMapIntensity: 1.35 });

  // Coba muat gambar .webp asli bila tersedia di server/produksi
  if (card && card.slug) {
    new THREE.TextureLoader().load(ASSET_BASE + card.slug + ".webp", (t2) => {
      t2.colorSpace = THREE.SRGBColorSpace;
      frontMat.map = t2;
      frontMat.needsUpdate = true;
    }, undefined, () => { /* tetap pakai plakat prosedural 3D */ });
  }

  // Badan kartu 3D tebal dengan pinggiran emas metalik
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 2.54, 0.085),
    [gold, gold, gold, gold, frontMat, backMat]
  );
  if (reversed) {
    frontMat.map.center.set(0.5, 0.5);
    frontMat.map.rotation = Math.PI;
  }
  g.add(slab);

  // Bingkai 3D timbul di sekeliling sisi kartu
  const frameTop = part(new THREE.BoxGeometry(1.62, 0.06, 0.11), gold, [0, 1.27, 0]);
  const frameBot = part(new THREE.BoxGeometry(1.62, 0.06, 0.11), gold, [0, -1.27, 0]);
  const frameL = part(new THREE.BoxGeometry(0.06, 2.58, 0.11), goldDark, [-0.79, 0, 0]);
  const frameR = part(new THREE.BoxGeometry(0.06, 2.58, 0.11), goldDark, [0.79, 0, 0]);
  g.add(frameTop, frameBot, frameL, frameR);

  // Ornamen Suit 3D nyata dalam bas-relief timbul khusus di sisi depan (+Z), tidak menembus sisi belakang
  const suitCrest = new THREE.Group();
  suitCrest.position.set(0, 0.08, 0.095);
  suitCrest.scale.set(1, 1, 0.24);
  const suitName = String((card && card.suit) || "major").toLowerCase();
  if (suitName.includes("cup")) {
    suitCrest.add(part(new THREE.CylinderGeometry(0.28, 0.12, 0.34, 16), gold, [0, 0.14, 0]));
    suitCrest.add(part(new THREE.CylinderGeometry(0.05, 0.06, 0.28, 10), goldDark, [0, -0.14, 0]));
    suitCrest.add(part(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 16), gold, [0, -0.3, 0]));
    suitCrest.add(part(new THREE.SphereGeometry(0.11, 12, 12), gem, [0, 0.34, 0]));
  } else if (suitName.includes("pentacle")) {
    suitCrest.add(part(new THREE.TorusGeometry(0.34, 0.055, 14, 36), gold));
    suitCrest.add(part(new THREE.OctahedronGeometry(0.22, 0), gem));
  } else if (suitName.includes("sword")) {
    suitCrest.add(part(new THREE.ConeGeometry(0.08, 0.78, 4), gem, [0, 0.18, 0]));
    suitCrest.add(part(new THREE.BoxGeometry(0.46, 0.07, 0.07), gold, [0, -0.18, 0]));
    suitCrest.add(part(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), goldDark, [0, -0.32, 0]));
  } else if (suitName.includes("wand")) {
    suitCrest.add(part(new THREE.CylinderGeometry(0.055, 0.075, 0.86, 10), gold, [0, 0, 0]));
    suitCrest.add(part(new THREE.OctahedronGeometry(0.14, 0), gem, [0, 0.48, 0]));
    suitCrest.add(part(new THREE.ConeGeometry(0.09, 0.2, 5), accent, [0.14, 0.12, 0], [0, 0, -0.7]));
    suitCrest.add(part(new THREE.ConeGeometry(0.09, 0.2, 5), accent, [-0.14, -0.1, 0], [0, 0, 0.7]));
  } else {
    // Major Arcana: Bintang 3D berlian + cincin orbit
    suitCrest.add(part(new THREE.OctahedronGeometry(0.28, 0), gold));
    suitCrest.add(part(new THREE.TorusGeometry(0.4, 0.032, 10, 36), accent, [0, 0, 0], [0.5, 0.3, 0]));
    suitCrest.add(part(new THREE.SphereGeometry(0.12, 12, 12), gem));
  }
  if (reversed) suitCrest.rotation.z = Math.PI;
  g.add(suitCrest);
  g.userData.suitCrest = suitCrest;

  return g;
}

/* ============================================================
   5. SISTEM EFEK ELEMEN 3D UNTUK SETIAP MODEL (Api/Air/Kayu/Logam/Tanah/Udara)
   ============================================================ */
function buildElementFX(elemKey, isCard) {
  const key = normElem(elemKey);
  const pal = ELEM_PALETTE[key] || ELEM_PALETTE.logam;
  const fx = new THREE.Group();
  const count = isMobile ? 28 : 52;
  const radius = isCard ? 1.55 : 1.48;

  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3); // [angle, radius, speed]
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = radius * (0.68 + Math.random() * 0.52);
    const y = (Math.random() - 0.5) * 2.6;
    pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    seeds.set([a, r, 0.35 + Math.random() * 0.65], i * 3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({
    color: pal.bright,
    map: key === "kayu" ? leafParticleTex : glowTex,
    size: (key === "kayu" ? 0.24 : 0.19) * (isMobile ? 1.2 : 1),
    transparent: true,
    opacity: 0.9,
    blending: key === "kayu" ? THREE.NormalBlending : THREE.AdditiveBlending,
    depthWrite: false
  });
  const pts = new THREE.Points(pGeo, pMat);
  fx.add(pts);

  // Tambahan objek 3D khusus per elemen yang bergerak aktif mengelilingi model
  const extras = [];
  if (key === "api") {
    const ring = part(new THREE.TorusGeometry(radius * 0.92, 0.024, 10, 48), new THREE.MeshBasicMaterial({ color: 0xff8433, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending }), [0, -0.95, 0], [Math.PI / 2, 0, 0]);
    fx.add(ring); extras.push(ring);
  } else if (key === "air") {
    for (let i = 0; i < 2; i++) {
      const rip = part(new THREE.RingGeometry(0.85, 0.93, 40), new THREE.MeshBasicMaterial({ color: 0x38e5f5, side: THREE.DoubleSide, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending }), [0, -1.18, 0], [Math.PI / 2, 0, 0]);
      rip.userData.ph = i * 0.5;
      fx.add(rip); extras.push(rip);
    }
  } else if (key === "tanah" || key === "logam") {
    const shMat = new THREE.MeshStandardMaterial({
      color: pal.main, metalness: key === "logam" ? 1 : 0.6, roughness: key === "logam" ? 0.15 : 0.32, emissive: pal.deep
    });
    const shGeo = key === "logam" ? new THREE.OctahedronGeometry(0.11, 0) : new THREE.CylinderGeometry(0.05, 0.1, 0.28, 6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const m = part(shGeo, shMat, [Math.cos(a) * radius, (i % 2 ? 0.45 : -0.45), Math.sin(a) * radius]);
      m.userData.a = a; m.userData.r = radius * (0.9 + (i % 2) * 0.15); m.userData.y = m.position.y;
      fx.add(m); extras.push(m);
    }
  } else {
    // Kayu & Udara: cincin heliks tipis
    const helix = part(new THREE.TorusGeometry(radius * 0.95, 0.02, 10, 56), new THREE.MeshBasicMaterial({ color: pal.main, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending }), [0, 0, 0], [0.65, 0.25, 0]);
    fx.add(helix); extras.push(helix);
  }

  fx.userData.update = (t) => {
    const p = pts.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a0 = seeds[i * 3], r0 = seeds[i * 3 + 1], sp = seeds[i * 3 + 2];
      let y = p.getY(i);
      if (key === "api") {
        y += 0.018 * sp;
        if (y > 1.4) y = -1.3;
        const a = a0 + t * (0.9 + 0.5 / r0);
        const r = r0 * (1 - (y + 1.3) * 0.14);
        p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
      } else if (key === "air") {
        y += 0.008 * sp;
        if (y > 1.35) y = -1.25;
        const a = a0 + Math.sin(t * 1.4 + i) * 0.25 + t * 0.35;
        p.setXYZ(i, Math.cos(a) * r0, y + Math.sin(t * 2 + i) * 0.01, Math.sin(a) * r0);
      } else if (key === "kayu") {
        y -= 0.009 * sp;
        if (y < -1.3) y = 1.35;
        const a = a0 + t * 0.55;
        p.setXYZ(i, Math.cos(a) * r0, y, Math.sin(a) * r0);
      } else if (key === "logam") {
        const a = a0 + t * 0.65 * sp;
        p.setXYZ(i, Math.cos(a) * r0, Math.sin(t * 1.3 + i) * 1.15, Math.sin(a) * r0);
      } else {
        y += 0.005 * sp;
        if (y > 1.3) y = -1.3;
        const a = a0 + t * 0.32;
        p.setXYZ(i, Math.cos(a) * r0, y, Math.sin(a) * r0);
      }
    }
    p.needsUpdate = true;

    if (key === "air") {
      extras.forEach((rip) => {
        const c = (t * 0.45 + rip.userData.ph) % 1;
        rip.scale.setScalar(0.55 + c * 1.35);
        rip.material.opacity = (1 - c) * 0.48;
      });
    } else if (key === "tanah" || key === "logam") {
      extras.forEach((m, idx) => {
        const a = m.userData.a + t * (key === "logam" ? 0.55 : 0.28);
        m.position.set(Math.cos(a) * m.userData.r, m.userData.y + Math.sin(t * 1.4 + idx) * 0.18, Math.sin(a) * m.userData.r);
        m.rotation.x = t * 0.7 + idx; m.rotation.y = t * 0.9;
      });
    } else {
      extras.forEach((r) => { r.rotation.z = t * 0.45; });
    }
  };
  return fx;
}

/* ============================================================
   6. PENGELOLA INSTANCE + ORBIT INTERAKTIF 360° + SCHEDULER VISIBILITAS
   ============================================================ */
const instances = new Map();
const observer = typeof IntersectionObserver !== "undefined"
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        const inst = instances.get(e.target);
        if (inst) inst.visible = e.isIntersecting;
      }
    }, { rootMargin: "120px" })
  : null;

function disposeScene(sc) {
  sc.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        if (m.map && m.map !== glowTex && m.map !== leafParticleTex) m.map.dispose();
        m.dispose();
      });
    }
  });
}

function unmount(container) {
  const prev = instances.get(container);
  if (!prev) return;
  if (observer) observer.unobserve(container);
  disposeScene(prev.scene);
  instances.delete(container);
}

function mount(container, cfg) {
  if (!container) return null;
  const renderer = getRenderer();
  if (!renderer) return null;
  unmount(container);

  const elemKey = normElem(cfg.element);
  const M = makeMaterials(elemKey);

  // Siapkan kanvas 2D target & label petunjuk rotasi
  container.innerHTML = "";
  container.classList.add("stage3d-host");
  const canvas = document.createElement("canvas");
  canvas.className = "stage3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const hint = document.createElement("span");
  hint.className = "stage3d-badge";
  hint.textContent = cfg.kind === "tarot" && cfg.flippable ? "⟳ Putar · Ketuk balik" : "⟳ Putar 3D";
  container.appendChild(canvas);
  container.appendChild(hint);

  const scene = new THREE.Scene();
  if (envTexture) {
    scene.environment = envTexture;
    if ("environmentIntensity" in scene) scene.environmentIntensity = 0.85;
  }
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 0.22, cfg.kind === "tarot" ? 5.2 : 4.55);
  camera.lookAt(0, 0, 0);

  // Pencahayaan studio Emas + Elemen
  scene.add(new THREE.AmbientLight(0xaad4eb, 0.55));
  const keyLight = new THREE.PointLight(0xffe7ae, 3.2, 20);
  keyLight.position.set(3.2, 3.4, 4.2);
  const rimLight = new THREE.PointLight(M.pal.light, 2.8, 18);
  rimLight.position.set(-3.4, -1.6, 2.8);
  scene.add(keyLight, rimLight);

  const root = new THREE.Group();
  let model;
  if (cfg.kind === "shio") model = buildShioModel(cfg.slug, M);
  else if (cfg.kind === "zodiac") model = buildZodiacModel(cfg.slug, M);
  else if (cfg.kind === "element") model = buildElementModel(cfg.slug, M);
  else model = buildTarotCardModel(cfg.card, cfg.reversed, M);
  root.add(model);

  const fx = buildElementFX(elemKey, cfg.kind === "tarot");
  scene.add(root, fx);

  // Orientasi awal kartu tarot: Bab 8 mulai menghadap belakang (Math.PI) sampai dibalik!
  const initialFlipY = (cfg.kind === "tarot" && cfg.startBack) ? Math.PI : 0;

  const inst = {
    container,
    canvas,
    ctx2d: canvas.getContext("2d"),
    scene,
    camera,
    root,
    model,
    fx,
    keyLight,
    kind: cfg.kind,
    visible: true,
    rotY: initialFlipY,
    rotX: 0.08,
    targetFlipY: initialFlipY,
    velY: 0,
    velX: 0,
    dragging: false,
    dragMoved: 0,
    lastX: 0,
    lastY: 0,
    flipped: !cfg.startBack,
    setFlipped(isOpen) {
      this.flipped = !!isOpen;
      this.targetFlipY = this.flipped ? 0 : Math.PI;
    }
  };

  // Interaksi 360° seret + inersia (mouse & sentuh)
  canvas.addEventListener("pointerdown", (e) => {
    inst.dragging = true;
    inst.dragMoved = 0;
    inst.lastX = e.clientX;
    inst.lastY = e.clientY;
    inst.velY = 0;
    inst.velX = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    container.classList.add("is-dragging");
    if (cfg.kind !== "tarot" || !cfg.flippable) e.stopPropagation();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!inst.dragging) return;
    const dx = e.clientX - inst.lastX;
    const dy = e.clientY - inst.lastY;
    inst.lastX = e.clientX;
    inst.lastY = e.clientY;
    inst.dragMoved += Math.abs(dx) + Math.abs(dy);
    inst.rotY += dx * 0.013;
    inst.rotX = Math.max(-0.85, Math.min(0.85, inst.rotX + dy * 0.01));
    inst.velY = dx * 0.008;
    inst.velX = dy * 0.005;
  });
  const endDrag = (e) => {
    if (!inst.dragging) return;
    inst.dragging = false;
    container.classList.remove("is-dragging");
    if (inst.dragMoved >= 8) {
      // Tandai baru saja diseret agar klik kartu tidak ikut terpicu saat selesai memutar 3D
      container.dataset.justDragged = String(Date.now());
    }
    try { canvas.releasePointerCapture(e.pointerId); } catch {}
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  instances.set(container, inst);
  if (observer) observer.observe(container);
  ensureLoop();
  return inst;
}

/* ---------- Loop Render Terpadu (hanya merender model yang sedang terlihat di layar!) ---------- */
let looping = false;
const clock = new THREE.Clock();
let pagePaused = false;
document.addEventListener("visibilitychange", () => { pagePaused = document.hidden; });

function ensureLoop() {
  if (looping) return;
  looping = true;
  let lastNow = performance.now();
  const tick = () => {
    requestAnimationFrame(tick);
    if (pagePaused || !instances.size) return;
    const renderer = getRenderer();
    if (!renderer) return;
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0.008, (now - lastNow) / 1000));
    lastNow = now;
    const t = clock.getElapsedTime();
    const dpr = Math.min(devicePixelRatio || 1, isMobile ? 1.35 : 1.75);
    const kFlip = 1 - Math.exp(-8.5 * dt);
    const damp = Math.pow(0.06, dt);

    instances.forEach((inst) => {
      if (!inst.visible) return;
      const rect = inst.container.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) return;

      const w = Math.max(64, Math.round(rect.width * dpr));
      const h = Math.max(64, Math.round(rect.height * dpr));
      if (inst.canvas.width !== w || inst.canvas.height !== h) {
        inst.canvas.width = w;
        inst.canvas.height = h;
      }

      if (!inst.dragging) {
        if (inst.kind === "tarot") {
          inst.rotY += inst.velY;
          inst.rotX = Math.max(-0.85, Math.min(0.85, inst.rotX + inst.velX));
          inst.velY *= damp;
          inst.velX *= damp;
          if (Math.abs(inst.velY) < 0.004) {
            const sway = RM ? 0 : Math.sin(t * 0.9) * 0.14;
            const target = inst.targetFlipY + sway;
            let diff = ((target - inst.rotY + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            inst.rotY += diff * kFlip;
            inst.rotX += ((RM ? 0 : Math.sin(t * 0.65) * 0.07) - inst.rotX) * kFlip;
          }
        } else {
          inst.rotY += inst.velY + (RM ? 0 : dt * 0.55);
          inst.rotX = Math.max(-0.85, Math.min(0.85, inst.rotX + inst.velX));
          inst.velY *= damp;
          inst.velX *= damp;
          inst.rotX += (0.12 - inst.rotX) * (1 - Math.exp(-3 * dt));
        }
      }

      inst.root.rotation.y = inst.rotY;
      inst.root.rotation.x = inst.rotX;
      if (!RM) {
        inst.root.position.y = Math.sin(t * 1.45) * 0.08;
        if (inst.model.userData.extraRings) {
          inst.model.userData.extraRings[0].rotation.z = t * 0.35;
          if (inst.model.userData.extraRings[1]) inst.model.userData.extraRings[1].rotation.z = -t * 0.48;
        }
        if (inst.model.userData.suitCrest) {
          inst.model.userData.suitCrest.rotation.y = Math.sin(t * 1.2) * 0.25;
        }
        inst.keyLight.position.x = Math.cos(t * 0.6) * 3.8;
        if (inst.fx && inst.fx.userData.update) inst.fx.userData.update(t);
      }

      renderer.setSize(w, h, false);
      inst.camera.aspect = w / h;
      inst.camera.updateProjectionMatrix();
      renderer.render(inst.scene, inst.camera);

      inst.ctx2d.clearRect(0, 0, w, h);
      inst.ctx2d.drawImage(renderer.domElement, 0, 0, w, h);
    });
  };
  tick();
}

/* ---------- Auto-upgrade Halaman Detail Ensiklopedia (/zodiak/*, /shio/*, /tarot/*) ---------- */
function autoMountEncyclopedia() {
  const ency = document.querySelector("main.ency");
  if (!ency) return;
  const path = (location.pathname || "").toLowerCase();
  const zm = path.match(/\/zodiak\/([a-z]+)/);
  const sm = path.match(/\/shio\/([a-z]+)/);
  const tm = path.match(/\/tarot\/([a-z0-9-]+)/);

  const kvText = (ency.querySelector(".kv") || {}).textContent || "";
  let cfg = null;
  if (zm && zm[1] !== "index") {
    const em = kvText.match(/Elemen\s*(Api|Air|Tanah|Udara)/i);
    cfg = { kind: "zodiac", slug: zm[1], element: em ? em[1] : "logam" };
  } else if (sm && sm[1] !== "index") {
    const em = kvText.match(/Elemen tetap\s*(Kayu|Api|Tanah|Logam|Air)/i);
    cfg = { kind: "shio", slug: sm[1], element: em ? em[1] : "logam" };
  } else if (tm && tm[1] !== "index") {
    const em = kvText.match(/Elemen\s*(Kayu|Api|Tanah|Logam|Air|Udara)/i);
    const suit = tm[1].startsWith("wands") ? "Wands" : tm[1].startsWith("cups") ? "Cups" : tm[1].startsWith("swords") ? "Swords" : tm[1].startsWith("pentacles") ? "Pentacles" : "Major Arcana";
    const h1 = ency.querySelector("h1");
    const title = h1 ? h1.textContent.split("·")[0].trim() : tm[1];
    cfg = { kind: "tarot", card: { slug: tm[1], nama: title, suit, elemen: em ? em[1] : "Logam", romawi: "✦" }, element: em ? em[1] : "logam", reversed: false, startBack: false };
  }

  if (cfg) {
    const stage = document.createElement("div");
    stage.className = "ency-model3d-stage" + (cfg.kind === "tarot" ? " ency-model3d-stage--tarot" : "");
    const h1Wrap = ency.querySelector(".ency-hero-head") || ency.querySelector("h1");
    if (h1Wrap && h1Wrap.parentNode) {
      h1Wrap.parentNode.insertBefore(stage, h1Wrap.nextSibling);
      mount(stage, cfg);
    }
  }
}

window.FUTURE_MODELS3D = { mount, unmount, getInstance: (el) => instances.get(el) };

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(autoMountEncyclopedia, 60));
else setTimeout(autoMountEncyclopedia, 60);
