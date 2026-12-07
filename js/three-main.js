/* FUTURE — js/three-main.js · Mesin Grafis 3D Futuristik (Three.js 0.170)
   - Langit bintang HYG dengan SDF glow lembut + Astrolabe 3D aktif
   - 12 Zodiak: konstelasi IAU berdenyut + berkas cahaya + cincin astrolabe 3D
   - 12 Shio: medali emas 24K PBR berukir relief (hewan + cabang bumi) + cincin orbital
   - Weton Jawa: orrery mekanis 7×5 (Saptawara × Pancawara) + kisi Kawung
   - 5 Elemen Wu Xing aktif & bergerak (Api: pusaran bara + korona panas · Air: gelombang
     bioluminesen + kaustik + riak · Kayu: pusaran daun zamrud + cincin energi ·
     Logam: percikan emas + prisma kristal tepi · Tanah: monolit kristal amber + cincin rune)
   - Numerologi: Bunga Kehidupan + polihedron Platonik + angka 3D ekstrusi
   - Tarot Bab 7 & 8: shader foil iridesen emas-sian + kilau mikro + panggung astrolabe holografik
   - Tanpa gradien ungu. Hormati prefers-reduced-motion. Adaptif 60 FPS di HP. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const ASSET_BASE = new URL("../assets/tarot/", import.meta.url).href;

(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mount = document.getElementById("bg3d");
  if (!mount) return;
  const STARS = (globalThis.FUTURE_STARS || {});
  const isMobile = matchMedia("(max-width: 720px)").matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const weakDevice = isMobile && navigator.deviceMemory && navigator.deviceMemory <= 2;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  } catch (e) { console.warn("WebGL tidak tersedia — fallback CSS aktif.", e); return; }

  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04070e, 0.00135);
  const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.1, 4000);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(innerWidth, innerHeight),
    isMobile ? 0.36 : 0.56,
    0.65,
    0.34
  );
  if (!weakDevice) composer.addPass(bloom);

  /* ---------- Environment PBR + Pencahayaan Dinamis (Emas & Sian) ---------- */
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    if ("environmentIntensity" in scene) scene.environmentIntensity = 0.72;
    pmrem.dispose();
  } catch (e) { /* env opsional */ }

  const ambientLight = new THREE.AmbientLight(0x88b4cc, 0.45);
  scene.add(ambientLight);
  const goldLight = new THREE.PointLight(0xffe19c, 2.4, 380);
  goldLight.position.set(60, 45, 40);
  scene.add(goldLight);
  const cyanLight = new THREE.PointLight(0x2be4dc, 1.8, 360);
  cyanLight.position.set(-70, -25, 20);
  scene.add(cyanLight);

  /* ---------- Tekstur Prosedural Bersama ---------- */
  const glowTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const cx = cv.getContext("2d");
    const g = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,252,240,.72)");
    g.addColorStop(0.55, "rgba(255,255,255,.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    cx.fillStyle = g; cx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  })();

  const leafTex = (angle, fill, edge) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const cx = cv.getContext("2d");
    cx.translate(32, 32); cx.rotate(angle);
    cx.beginPath();
    cx.moveTo(-26, 0);
    cx.quadraticCurveTo(0, -16, 26, 0);
    cx.quadraticCurveTo(0, 16, -26, 0);
    cx.fillStyle = fill; cx.fill();
    cx.strokeStyle = edge; cx.lineWidth = 1.6; cx.stroke();
    cx.beginPath(); cx.moveTo(-22, 0); cx.lineTo(22, 0);
    cx.strokeStyle = "rgba(255,244,200,.45)"; cx.lineWidth = 1; cx.stroke();
    return new THREE.CanvasTexture(cv);
  };

  /* Tekstur punggung kartu futuristik astrolabe emas + sian (tampil memukau tanpa .webp) */
  const cardBackTex = (() => {
    const cv = document.createElement("canvas"); cv.width = 360; cv.height = 620;
    const cx = cv.getContext("2d");
    const bg = cx.createLinearGradient(0, 0, 360, 620);
    bg.addColorStop(0, "#0d1c34");
    bg.addColorStop(0.5, "#07101f");
    bg.addColorStop(1, "#040914");
    cx.fillStyle = bg; cx.fillRect(0, 0, 360, 620);

    const rg = cx.createRadialGradient(180, 310, 20, 180, 310, 260);
    rg.addColorStop(0, "rgba(43,228,220,0.22)");
    rg.addColorStop(0.5, "rgba(230,194,120,0.14)");
    rg.addColorStop(1, "rgba(4,9,20,0)");
    cx.fillStyle = rg; cx.fillRect(0, 0, 360, 620);

    cx.strokeStyle = "rgba(230,194,120,0.92)"; cx.lineWidth = 4; cx.strokeRect(16, 16, 328, 588);
    cx.strokeStyle = "rgba(43,228,220,0.52)"; cx.lineWidth = 1.6; cx.strokeRect(28, 28, 304, 564);

    // Lingkaran astrolabe tengah
    cx.save(); cx.translate(180, 310);
    cx.strokeStyle = "rgba(230,194,120,0.72)"; cx.lineWidth = 2;
    cx.beginPath(); cx.arc(0, 0, 112, 0, Math.PI * 2); cx.stroke();
    cx.strokeStyle = "rgba(43,228,220,0.55)"; cx.setLineDash([6, 8]);
    cx.beginPath(); cx.arc(0, 0, 88, 0, Math.PI * 2); cx.stroke();
    cx.setLineDash([]);
    // Elips orbit menyilang
    cx.strokeStyle = "rgba(43,228,220,0.38)"; cx.lineWidth = 1.4;
    cx.save(); cx.rotate(0.55); cx.beginPath(); cx.ellipse(0, 0, 108, 38, 0, 0, Math.PI * 2); cx.stroke(); cx.restore();
    cx.save(); cx.rotate(-0.55); cx.beginPath(); cx.ellipse(0, 0, 108, 38, 0, 0, Math.PI * 2); cx.stroke(); cx.restore();
    // Bintang 8-ujung emas timbul
    cx.fillStyle = "#f2d692";
    cx.shadowColor = "rgba(230,194,120,0.75)"; cx.shadowBlur = 22;
    cx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 74 : 20;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) cx.moveTo(x, y); else cx.lineTo(x, y);
    }
    cx.closePath(); cx.fill();
    cx.shadowBlur = 0;
    cx.fillStyle = "#06101f"; cx.beginPath(); cx.arc(0, 0, 16, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = "#2be4dc"; cx.lineWidth = 2.5; cx.stroke();
    cx.fillStyle = "#8ef8f2"; cx.beginPath(); cx.arc(0, 0, 5, 0, Math.PI * 2); cx.fill();
    cx.restore();

    // Ornamen sudut + label FUTURE
    cx.fillStyle = "#e6c278"; cx.font = "600 18px serif"; cx.textAlign = "center";
    cx.fillText("✦   FUTURE   ✦", 180, 68);
    cx.fillText("✦   ARCANA   ✦", 180, 562);

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  /* ---------- Shader Foil Kartu Tarot: Iridesen Emas-Sian + Kilau Mikro (tanpa ungu) ---------- */
  const foilMats = [];
  const foilMaterial = (tex) => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        map: { value: tex },
        uTime: { value: 0 },
        uFade: { value: 1 },
        uMouse: { value: new THREE.Vector2(0, 0) }
      },
      vertexShader: [
        "varying vec2 vUv; varying vec3 vN; varying vec3 vP;",
        "void main(){",
        "  vUv = uv;",
        "  vN = normalize(mat3(modelMatrix) * normal);",
        "  vP = (modelMatrix * vec4(position, 1.0)).xyz;",
        "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D map; uniform float uTime; uniform float uFade; uniform vec2 uMouse;",
        "varying vec2 vUv; varying vec3 vN; varying vec3 vP;",
        "float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
        "void main(){",
        "  vec3 V = normalize(cameraPosition - vP);",
        "  float ndv = clamp(dot(normalize(vN), V), 0.0, 1.0);",
        "  float fres = pow(1.0 - ndv, 2.0);",
        "  float wave = 0.5 + 0.5 * sin(vUv.x * 26.0 + vUv.y * 54.0 + uTime * 0.7 + uMouse.x * 5.0 + ndv * 6.0);",
        "  vec3 gold = vec3(0.96, 0.85, 0.56);",
        "  vec3 cyan = vec3(0.18, 0.90, 0.86);",
        "  vec3 foilCol = mix(gold, cyan, 0.38 * sin(vUv.y * 6.0 + uTime * 0.6 + ndv * 4.0) + 0.38);",
        "  vec2 grid = floor(vUv * 42.0);",
        "  float flake = step(0.955, hash21(grid + floor(uTime * 1.4))) * (0.4 + 0.6 * fres);",
        "  vec3 tex = texture2D(map, vUv).rgb;",
        "  vec3 col = tex + foilCol * fres * (0.28 + 0.68 * wave) * 0.52 + gold * flake * 0.45;",
        "  gl_FragColor = vec4(col, uFade);",
        "  #include <tonemapping_fragment>",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n")
    });
    foilMats.push(mat);
    return mat;
  };

  /* ---------- Langit: Bintang HYG + Astrolabe Hero + Kartu Melayang ---------- */
  const bvColor = (bv) => {
    if (bv == null || isNaN(bv)) return new THREE.Color(0.94, 0.97, 1.0);
    const x = Math.max(-0.4, Math.min(2.0, bv));
    const r = x < 0 ? 0.82 : 1.0;
    const g = x < 0 ? 0.96 : Math.max(0.45, 0.92 - x * 0.22);
    const b = x < 0 ? 1.0 : Math.max(0.28, 0.85 - x * 0.34);
    return new THREE.Color(r, g, b);
  };
  const spherePos = (raDeg, dec, r) => {
    const ra = raDeg * Math.PI / 180, dd = dec * Math.PI / 180;
    return new THREE.Vector3(r * Math.cos(dd) * Math.cos(ra), r * Math.sin(dd), r * Math.cos(dd) * Math.sin(ra) * -1);
  };

  const skyGroup = new THREE.Group(); scene.add(skyGroup);
  if (STARS.stars && STARS.stars.length) {
    const n = STARS.stars.length, R = 1600;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    STARS.stars.forEach((s, i) => {
      const p = spherePos(s[0], s[1], R);
      pos.set([p.x, p.y, p.z], i * 3);
      const c = bvColor(s[3]);
      const lum = Math.pow(Math.max(0.22, (5.6 - s[2]) / 5.6), 1.05);
      col.set([c.r * lum, c.g * lum, c.b * lum], i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({
      size: 6.5, map: glowTex, vertexColors: true, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, sizeAttenuation: true, depthWrite: false
    });
    skyGroup.add(new THREE.Points(g, m));
  }

  const goldEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe6c278, metalness: 0.98, roughness: 0.22, envMapIntensity: 1.5, emissive: 0x332409
  });
  const cyanRingMat = new THREE.MeshStandardMaterial({
    color: 0x2be4dc, metalness: 0.85, roughness: 0.25, envMapIntensity: 1.2, emissive: 0x0c4a4c, transparent: true, opacity: 0.65
  });

  // Bab 0 & 9: Astrolabe 3D berputar di perimeter + 4 kartu foil melayang di kedalaman tepi (bebas teks)
  const heroGroup = new THREE.Group(); scene.add(heroGroup);
  const heroRings = [];
  {
    const heroGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c278, metalness: 0.95, roughness: 0.25, envMapIntensity: 1.2, emissive: 0x261a06, transparent: true, opacity: 0.34
    });
    const heroCyanMat = new THREE.MeshStandardMaterial({
      color: 0x2be4dc, metalness: 0.8, roughness: 0.28, envMapIntensity: 1.0, emissive: 0x0a383a, transparent: true, opacity: 0.28
    });
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(96, 0.36, 12, 128), heroGoldMat);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(114, 0.28, 12, 128), heroCyanMat);
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(82, 0.24, 10, 112), heroCyanMat);
    r1.rotation.set(0.32, 0.14, 0); r2.rotation.set(-0.28, 0.22, 0.15); r3.rotation.set(0.55, -0.18, 0);
    heroRings.push(r1, r2, r3);
    heroGroup.add(r1, r2, r3);
    heroGroup.position.set(0, 0, -145);
  }
  const floatCards = new THREE.Group(); scene.add(floatCards);
  {
    const slots = [
      [-118, 34, -120, 0.14, 0.42, -0.08],
      [120, 32, -124, 0.10, -0.45, 0.08],
      [-112, -38, -138, -0.12, 0.35, 0.06],
      [114, -36, -136, -0.10, -0.35, -0.06]
    ];
    slots.forEach(([x, y, z, rx, ry, rz], i) => {
      const f = foilMaterial(cardBackTex);
      const card = new THREE.Mesh(new THREE.BoxGeometry(11, 18.5, 0.32), [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, f, f]);
      card.position.set(x, y, z);
      card.rotation.set(rx, ry, rz);
      card.userData.baseY = y;
      card.userData.ph = i * 1.6;
      floatCards.add(card);
    });
  }

  /* ---------- Bab 1: Gyroscope Aurik Halus (menjaga keterbacaan surat) ---------- */
  const synthGroup = new THREE.Group(); scene.add(synthGroup);
  {
    const sr1 = new THREE.Mesh(new THREE.TorusGeometry(68, 0.45, 12, 128), goldEdgeMat);
    const sr2 = new THREE.Mesh(new THREE.TorusGeometry(54, 0.35, 12, 112), cyanRingMat);
    synthGroup.add(sr1, sr2);
    synthGroup.position.set(0, 4, -125);
    synthGroup.visible = false;
  }

  /* ---------- Bab 2: Konstelasi Zodiak IAU + Node Bintang Berdenyut + Astrolabe ---------- */
  const CONS_MAP = { aries: "Ari", taurus: "Tau", gemini: "Gem", cancer: "Cnc", leo: "Leo", virgo: "Vir", libra: "Lib", scorpio: "Sco", sagittarius: "Sgr", capricorn: "Cap", aquarius: "Aqr", pisces: "Pis" };
  const consGroup = new THREE.Group(); scene.add(consGroup);
  const consAstrolabe = new THREE.Group(); scene.add(consAstrolabe);
  {
    const ar1 = new THREE.Mesh(new THREE.TorusGeometry(56, 0.55, 14, 128), goldEdgeMat);
    const ar2 = new THREE.Mesh(new THREE.TorusGeometry(44, 0.38, 12, 112), cyanRingMat);
    ar1.rotation.set(0.4, 0.25, 0); ar2.rotation.set(-0.6, -0.2, 0.3);
    consAstrolabe.add(ar1, ar2);
    consAstrolabe.position.set(0, 0, -90);
    consAstrolabe.visible = false;
  }
  let consStarSprites = [], consLineMat = null;
  function buildConstellation(slug) {
    consGroup.clear(); consStarSprites = [];
    const key = CONS_MAP[slug]; if (!key || !STARS.zodiacLines || !STARS.zodiacLines[key]) return;
    consLineMat = new THREE.LineBasicMaterial({ color: 0x2be4dc, transparent: true, opacity: 0.78 });
    const goldLineMat = new THREE.LineBasicMaterial({ color: 0xf2d692, transparent: true, opacity: 0.55 });
    const R = 1520; const center = new THREE.Vector3();
    let count = 0;
    const seenPts = new Set();
    STARS.zodiacLines[key].forEach((line, li) => {
      const pts = line.map(([ra, dec]) => spherePos(ra, dec, R));
      pts.forEach(p => {
        center.add(p); count++;
        const pk = Math.round(p.x) + "," + Math.round(p.y);
        if (!seenPts.has(pk)) {
          seenPts.add(pk);
          const spr = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glowTex, color: li % 2 === 0 ? 0xf8e6b8 : 0x8ef8f2,
            transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
          }));
          spr.position.copy(p);
          spr.scale.set(34, 34, 1);
          spr.userData.ph = seenPts.size * 0.9;
          consGroup.add(spr); consStarSprites.push(spr);
        }
      });
      consGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), li % 2 === 0 ? consLineMat : goldLineMat));
    });
    center.divideScalar(Math.max(1, count));
    (STARS.named || []).filter(s => s.con === key && s.mag < 2.8).slice(0, 6).forEach(s => {
      const p = spherePos(s.ra, s.dec, R);
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64;
      const cx = cv.getContext("2d"); cx.font = "600 24px Georgia, serif"; cx.fillStyle = "#f8e6b8";
      cx.textAlign = "center"; cx.fillText(s.n, 128, 38);
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.92 }));
      spr.position.copy(p.multiplyScalar(1.03)); spr.scale.set(92, 23, 1);
      consGroup.add(spr);
    });
    return center;
  }
  let consCenter = buildConstellation("taurus");
  consGroup.visible = false;

  /* ---------- Bab 3: Medali Shio 24K PBR Relief + Cincin Orbital Imperial ---------- */
  const medalGroup = new THREE.Group(); scene.add(medalGroup);
  const medalPivot = new THREE.Group(); medalGroup.add(medalPivot);
  let medalCoin = null, medalOuterRing = null, medalInnerRing = null, medalSparks = null;
  {
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xe6c278, metalness: 1.0, roughness: 0.22, envMapIntensity: 1.7, emissive: 0x2a1d06
    });
    medalCoin = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 4.6, 96), coinMat);
    medalCoin.rotation.x = Math.PI / 2;
    medalPivot.add(medalCoin);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(25, 1.5, 18, 96),
      new THREE.MeshStandardMaterial({ color: 0xf8e6b8, metalness: 1, roughness: 0.16, envMapIntensity: 1.8, emissive: 0x3b2a0b })
    );
    rim.rotation.x = Math.PI / 2;
    medalCoin.add(rim);

    // Dua cincin orbital berlawanan arah di sekeliling koin
    medalOuterRing = new THREE.Mesh(new THREE.TorusGeometry(35, 0.55, 14, 96), cyanRingMat);
    medalOuterRing.rotation.set(0.65, 0.2, 0);
    medalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(30.5, 0.45, 14, 96), goldEdgeMat);
    medalInnerRing.rotation.set(-0.55, -0.3, 0.2);
    medalGroup.add(medalOuterRing, medalInnerRing);

    // Partikel debu emas mengorbit medali
    const spCount = isMobile ? 48 : 96;
    const spPos = new Float32Array(spCount * 3);
    for (let i = 0; i < spCount; i++) {
      const a = (i / spCount) * Math.PI * 2;
      const r = 30 + Math.random() * 14;
      spPos.set([Math.cos(a) * r, (Math.random() - 0.5) * 26, Math.sin(a) * r], i * 3);
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
    medalSparks = new THREE.Points(spGeo, new THREE.PointsMaterial({
      color: 0xf8e6b8, map: glowTex, size: 2.8, transparent: true, opacity: 0.78,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    medalGroup.add(medalSparks);

    // Kanvas relief 512×512: goresan brushed-gold konsentris + segel cabang bumi timbul
    const cv = document.createElement("canvas"); cv.width = cv.height = 512;
    const cx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    let char = "午";
    const draw = (c) => {
      cx.fillStyle = "#181207"; cx.fillRect(0, 0, 512, 512);
      // Cincin brushed-gold konsentris
      for (let r = 24; r < 245; r += 8) {
        cx.strokeStyle = r % 16 === 0 ? "rgba(255,236,184,0.22)" : "rgba(180,136,52,0.12)";
        cx.lineWidth = 1.5;
        cx.beginPath(); cx.arc(256, 256, r, 0, Math.PI * 2); cx.stroke();
      }
      // Ornamen oktagonal imperial
      cx.strokeStyle = "#f8e6b8"; cx.lineWidth = 6;
      cx.beginPath(); cx.arc(256, 256, 224, 0, Math.PI * 2); cx.stroke();
      cx.strokeStyle = "rgba(43,228,220,0.65)"; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(256, 256, 198, 0, Math.PI * 2); cx.stroke();
      // Karakter timbul
      cx.fillStyle = "#fff1c7"; cx.font = "bold 250px serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
      cx.shadowColor = "#ffdf85"; cx.shadowBlur = 18;
      cx.fillText(c, 256, 268);
      cx.shadowBlur = 0;
      tex.needsUpdate = true;
    };
    draw(char);
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xdba94f, metalness: 0.96, roughness: 0.24, envMapIntensity: 1.65,
      bumpMap: tex, bumpScale: 2.2, emissiveMap: tex, emissive: 0x614414
    });
    const face1 = new THREE.Mesh(new THREE.CircleGeometry(22.6, 64), faceMat);
    face1.position.y = 2.4; face1.rotation.x = -Math.PI / 2;
    const face2 = face1.clone(); face2.position.y = -2.4; face2.rotation.x = Math.PI / 2;
    medalCoin.add(face1, face2);
    medalGroup.userData.setChar = (c) => { char = c || char; draw(char); };
    // Posisikan miring agar wajah koin menghadap kamera dengan elegan di sisi kanan-tengah
    medalGroup.position.set(innerWidth >= 960 ? 54 : 0, 6, -86);
    medalGroup.visible = false;
  }
  const SHIO_CHAR = { tikus: "子", kerbau: "丑", macan: "寅", kelinci: "卯", naga: "辰", ular: "巳", kuda: "午", kambing: "未", monyet: "申", ayam: "酉", anjing: "戌", babi: "亥" };

  /* ---------- Bab 4: Orrery Weton Jawa (Saptawara 7 × Pancawara 5 + Kisi Kawung) ---------- */
  const wetonGroup = new THREE.Group(); scene.add(wetonGroup);
  const wetonOuter = new THREE.Group(), wetonInner = new THREE.Group();
  let wetonCore = null;
  {
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xe6c278, metalness: 0.92, roughness: 0.26, envMapIntensity: 1.3, emissive: 0x2c1e07 });
    const outerTrack = new THREE.Mesh(new THREE.TorusGeometry(54, 0.75, 12, 96), ringMat);
    wetonOuter.add(outerTrack);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const node = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.0, 10, 36), ringMat);
      node.position.set(Math.cos(a) * 54, Math.sin(a) * 54, 0);
      wetonOuter.add(node);
    }
    const innerTrack = new THREE.Mesh(new THREE.TorusGeometry(34, 0.65, 12, 96), cyanRingMat);
    wetonInner.add(innerTrack);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), cyanRingMat);
      node.position.set(Math.cos(a) * 34, Math.sin(a) * 34, 0);
      wetonInner.add(node);
    }
    wetonCore = new THREE.Mesh(new THREE.OctahedronGeometry(10, 0), new THREE.MeshStandardMaterial({
      color: 0xf8e6b8, metalness: 0.95, roughness: 0.2, envMapIntensity: 1.5, emissive: 0x3b2a0a, wireframe: true
    }));
    wetonGroup.add(wetonOuter, wetonInner, wetonCore);

    // Kisi batik Kawung prosedural halus di belakang
    const bcv = document.createElement("canvas"); bcv.width = bcv.height = 512;
    const bx = bcv.getContext("2d");
    bx.clearRect(0, 0, 512, 512);
    bx.strokeStyle = "rgba(230,194,120,0.42)"; bx.lineWidth = 2;
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
      const ox = gx * 64 + (gy % 2 ? 32 : 0), oy = gy * 64;
      for (let k = 0; k < 4; k++) {
        const ax = [0, 1, 0, -1][k] * 26, ay = [1, 0, -1, 0][k] * 26;
        bx.beginPath(); bx.ellipse(ox + ax * 0.6, oy + ay * 0.6, 24, 24, 0, 0, Math.PI * 2); bx.stroke();
      }
    }
    const batik = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bcv), transparent: true, opacity: 0.12, depthWrite: false })
    );
    batik.position.set(0, 0, -40);
    wetonGroup.add(batik);
    wetonGroup.position.set(innerWidth >= 960 ? 44 : 0, 4, -84);
    wetonGroup.visible = false;
  }

  /* ---------- Bab 5: Semua 5 Elemen Wu Xing (Animasi 3D Aktif & Ramah Teks) ---------- */
  const ELEM_CONF = {
    api: { n: 680 }, air: { n: 640 }, kayu: { n: 540 }, logam: { n: 560 }, tanah: { n: 520 }
  };
  const elemGroup = new THREE.Group(); scene.add(elemGroup);
  let elemCurrent = null, elemCurrentSlug = null, elemTarget = null;

  const fades = [];
  function startFade(group, to, onDone) {
    fades.push({ group, to, k: group.userData.fadeK == null ? (to === 1 ? 0 : 1) : group.userData.fadeK, t0: performance.now(), dur: 650, onDone });
  }
  function applyFade(group, k) {
    group.userData.fadeK = k;
    group.traverse(o => {
      const m = o.material; if (!m) return;
      if (m.userData && m.userData.fadeUniform) m.uniforms.uFade.value = k;
      else if ("opacity" in m) m.opacity = (m.userData && m.userData.base != null ? m.userData.base : 1) * k;
    });
  }
  function disposeGroup(group) {
    group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && !o.material.userData.sharedTex) o.material.dispose();
    });
  }

  // Distribusi partikel membentuk bingkai kosmik: lebih padat di tepi/atas/bawah agar teks tengah tetap bening!
  function peripheralPoint(radiusMin, radiusMax, yRange, zMin, zMax) {
    const a = Math.random() * Math.PI * 2;
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);
    const x = Math.cos(a) * r * 1.25;
    const y = (Math.random() - 0.5) * yRange;
    const z = zMin - Math.random() * (zMax - zMin);
    return [x, y, z];
  }

  function buildElementGroup(slug) {
    const scale = weakDevice ? 0.28 : (isMobile ? 0.45 : 1);
    const n = Math.round((ELEM_CONF[slug] || ELEM_CONF.logam).n * scale);
    const group = new THREE.Group();
    let update = null;

    if (slug === "api") {
      // ELEMEN API: Pusaran Bara Emas-Tembaga Heliks + Cincin Korona Panas Berdenyut
      const mkVortex = (count, size, color, opacity, rMin, rMax) => {
        const pos = new Float32Array(count * 3);
        const radii = new Float32Array(count), angles = new Float32Array(count), speeds = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          const r = rMin + Math.random() * (rMax - rMin);
          const a = Math.random() * Math.PI * 2;
          const y = (Math.random() - 0.5) * 165;
          radii[i] = r; angles[i] = a; speeds[i] = 0.25 + Math.random() * 0.45;
          pos.set([Math.cos(a) * r * 1.2, y, -95 + Math.sin(a) * r * 0.65], i * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const m = new THREE.PointsMaterial({
          color, map: glowTex, size: size * (isMobile ? 1.4 : 1),
          transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false
        });
        m.userData.base = opacity;
        return { pts: new THREE.Points(g, m), mat: m, radii, angles, speeds };
      };
      const core = mkVortex(Math.round(n * 0.45), 2.8, 0xfff0c8, 0.78, 36, 95);
      const ember = mkVortex(Math.round(n * 0.55), 4.6, 0xff7b24, 0.68, 42, 118);
      group.add(core.pts, ember.pts);

      // Shader korona panas lembut di latar belakang
      const corona = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: [
          "uniform float uTime; uniform float uFade; varying vec2 vUv;",
          "void main(){",
          "  vec2 p = vUv - 0.5; float d = length(p);",
          "  float w = sin(vUv.x*9.0 + uTime*1.3)*0.45 + sin(vUv.y*12.0 - uTime*1.1)*0.35 + sin((vUv.x-vUv.y)*10.0 + uTime*0.8)*0.2;",
          "  float ring = smoothstep(0.52, 0.12, d) * smoothstep(0.02, 0.22, d);",
          "  float a = ring * (0.45 + 0.55 * (w*0.5+0.5)) * 0.18 * uFade;",
          "  vec3 col = mix(vec3(0.85, 0.26, 0.04), vec3(1.0, 0.78, 0.34), w*0.5+0.5);",
          "  gl_FragColor = vec4(col, a);",
          "}"
        ].join("\n")
      });
      corona.userData.fadeUniform = "uFade";
      const coronaMesh = new THREE.Mesh(new THREE.PlaneGeometry(340, 210), corona);
      coronaMesh.position.set(0, -4, -175);
      group.add(coronaMesh);

      // 2 Cincin api heliks berputar
      const flameRing1 = new THREE.Mesh(new THREE.TorusGeometry(62, 0.5, 12, 96), new THREE.MeshBasicMaterial({ color: 0xff8c2b, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
      flameRing1.material.userData.base = 0.35;
      flameRing1.position.set(0, -10, -110);
      flameRing1.rotation.x = Math.PI * 0.44;
      group.add(flameRing1);

      update = (t) => {
        corona.uniforms.uTime.value = t;
        flameRing1.rotation.z = t * 0.32;
        flameRing1.scale.setScalar(1 + Math.sin(t * 2.1) * 0.06);
        [core, ember].forEach((L, li) => {
          const p = L.pts.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const a = L.angles[i] + t * (0.18 + 14 / (L.radii[i] + 15)) * (li === 0 ? 1 : 0.78);
            let y = p.getY(i) + L.speeds[i];
            if (y > 88) y = -88;
            const r = L.radii[i] * (1 - (y + 88) / 480);
            p.setXYZ(i, Math.cos(a) * r * 1.2, y, -95 + Math.sin(a) * r * 0.65);
          }
          p.needsUpdate = true;
        });
      };
    } else if (slug === "air") {
      // ELEMEN AIR: Gelombang Bioluminesen Gerstner + Kaustik Sian-Aqua + Tetes Mengalir + Riak 3D
      const waterMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
        vertexShader: [
          "uniform float uTime; varying vec2 vUv; varying float vElev;",
          "void main(){",
          "  vUv = uv; vec3 pos = position;",
          "  float e1 = sin(pos.x * 0.045 + uTime * 1.15) * cos(pos.y * 0.04 - uTime * 0.85) * 4.5;",
          "  float e2 = sin((pos.x + pos.y) * 0.032 - uTime * 1.4) * 2.4;",
          "  pos.z += e1 + e2; vElev = (e1 + e2) / 7.0;",
          "  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);",
          "}"
        ].join("\n"),
        fragmentShader: [
          "uniform float uTime; uniform float uFade; varying vec2 vUv; varying float vElev;",
          "void main(){",
          "  vec2 c = vUv - 0.5; float radial = smoothstep(0.52, 0.14, length(c));",
          "  float crest = clamp(vElev * 0.55 + 0.5, 0.0, 1.0);",
          "  float caust = sin(vUv.x * 26.0 + uTime * 1.1) * sin(vUv.y * 20.0 - uTime * 1.3) + sin((vUv.x + vUv.y) * 18.0 + uTime * 0.7) * 0.8;",
          "  float web = pow(clamp(caust * 0.5 + 0.5, 0.0, 1.0), 3.4);",
          "  vec3 deep = vec3(0.02, 0.12, 0.24);",
          "  vec3 cyan = vec3(0.17, 0.89, 0.86);",
          "  vec3 pearl = vec3(0.75, 0.98, 1.0);",
          "  vec3 col = mix(deep, cyan, crest * 0.75) + pearl * web * 0.55;",
          "  gl_FragColor = vec4(col, radial * (0.24 + web * 0.22) * uFade);",
          "}"
        ].join("\n")
      });
      waterMat.userData.fadeUniform = "uFade";
      const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(340, 190, isMobile ? 36 : 64, isMobile ? 28 : 48), waterMat);
      waterMesh.position.set(0, -48, -125);
      waterMesh.rotation.x = -Math.PI * 0.42;
      group.add(waterMesh);

      // 3 Cincin riak konsentris mengembang di permukaan air
      const ripples = [];
      for (let i = 0; i < 3; i++) {
        const rm = new THREE.MeshBasicMaterial({ color: 0x38e5f5, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending });
        rm.userData.base = 0.35;
        const rMesh = new THREE.Mesh(new THREE.RingGeometry(18, 19.4, 64), rm);
        rMesh.rotation.x = -Math.PI * 0.42;
        rMesh.position.set(-45 + i * 45, -42, -115 - i * 10);
        rMesh.userData.ph = i * 2.1;
        ripples.push(rMesh); group.add(rMesh);
      }

      // Tetes bioluminesen mengalir bergelombang di pinggiran
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) pos.set(peripheralPoint(42, 115, 160, -60, -180), i * 3);
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dMat = new THREE.PointsMaterial({ color: 0x56e4f7, map: glowTex, size: 3.4 * (isMobile ? 1.3 : 1), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
      dMat.userData.base = 0.7;
      const drops = new THREE.Points(g, dMat);
      group.add(drops);

      update = (t) => {
        waterMat.uniforms.uTime.value = t;
        ripples.forEach((rm) => {
          const cycle = (t * 0.32 + rm.userData.ph) % 1;
          const sc = 0.5 + cycle * 2.4;
          rm.scale.set(sc, sc, 1);
          rm.material.opacity = (1 - cycle) * 0.32 * (group.userData.fadeK || 1);
        });
        const p = drops.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let x = p.getX(i) + Math.sin(t * 1.1 + i * 0.19) * 0.14;
          let y = p.getY(i) + 0.18 + Math.cos(t * 0.9 + i * 0.11) * 0.04;
          if (y > 86) y = -86;
          if (x > 145) x = -145; else if (x < -145) x = 145;
          p.setXYZ(i, x, y, p.getZ(i));
        }
        p.needsUpdate = true;
      };
    } else if (slug === "kayu") {
      // ELEMEN KAYU: Pusaran Daun Zamrud-Emas Heliks + Cincin Vitalitas Zamrud
      const mkLeafLayer = (count, size, ang, fill, edge, op) => {
        const pos = new Float32Array(count * 3);
        const rad = new Float32Array(count), theta = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          const r = 46 + Math.random() * 82;
          const a = Math.random() * Math.PI * 2;
          rad[i] = r; theta[i] = a;
          pos.set([Math.cos(a) * r * 1.18, (Math.random() - 0.5) * 165, -95 + Math.sin(a) * r * 0.6], i * 3);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const m = new THREE.PointsMaterial({ map: leafTex(ang, fill, edge), size: size * (isMobile ? 1.35 : 1), transparent: true, opacity: op, depthWrite: false });
        m.userData.base = op;
        return { pts: new THREE.Points(g, m), rad, theta };
      };
      const l1 = mkLeafLayer(Math.round(n * 0.55), 5.6, 0.65, "rgba(52,211,132,0.88)", "#e6c278", 0.78);
      const l2 = mkLeafLayer(Math.round(n * 0.45), 4.2, -0.55, "rgba(16,165,104,0.85)", "#8ef8f2", 0.72);
      group.add(l1.pts, l2.pts);

      const jadeRing = new THREE.Mesh(
        new THREE.TorusGeometry(60, 0.5, 12, 96),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending })
      );
      jadeRing.material.userData.base = 0.34;
      jadeRing.position.set(0, 0, -110);
      jadeRing.rotation.set(0.75, 0.25, 0);
      group.add(jadeRing);

      update = (t) => {
        jadeRing.rotation.z = t * 0.24;
        jadeRing.rotation.y = Math.sin(t * 0.35) * 0.3;
        [l1, l2].forEach((L, idx) => {
          const p = L.pts.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const a = L.theta[i] + t * (idx === 0 ? 0.15 : -0.11);
            let y = p.getY(i) + (idx === 0 ? 0.14 : -0.12);
            if (y > 88) y = -88; else if (y < -88) y = 88;
            p.setXYZ(i, Math.cos(a) * L.rad[i] * 1.18 + Math.sin(t + i) * 1.5, y, -95 + Math.sin(a) * L.rad[i] * 0.6);
          }
          p.needsUpdate = true;
        });
      };
    } else if (slug === "logam") {
      // ELEMEN LOGAM: Percikan Emas-Platinum Berkedip di Tepi + Prisma Emas 3D di Bingkai Samping (TIDAK menutupi teks!)
      const mkSparks = (count, size, color, op) => {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) pos.set(peripheralPoint(48, 125, 165, -65, -185), i * 3);
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const m = new THREE.PointsMaterial({ color, map: glowTex, size: size * (isMobile ? 1.35 : 1), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
        m.userData.base = op;
        return { pts: new THREE.Points(g, m), mat: m };
      };
      const s1 = mkSparks(Math.round(n * 0.6), 2.8, 0xf8dc82, 0.72);
      const s2 = mkSparks(Math.round(n * 0.4), 3.8, 0xdff8ff, 0.62);
      group.add(s1.pts, s2.pts);

      // Prisma kristal emas berkilau khusus di sisi kiri & kanan luar viewport (bebas teks)
      const prismMat = new THREE.MeshStandardMaterial({
        color: 0xe6c278, metalness: 1.0, roughness: 0.16, envMapIntensity: 1.9, emissive: 0x2e2108, transparent: true, opacity: 0.72
      });
      prismMat.userData.base = 0.72;
      const prisms = [];
      const prismCoords = [[-86, 28, -96], [88, 22, -98], [-82, -28, -110], [84, -30, -108]];
      prismCoords.forEach(([x, y, z], i) => {
        const pr = new THREE.Mesh(new THREE.OctahedronGeometry(3.2 + (i % 2) * 1.1, 0), prismMat);
        pr.position.set(x, y, z);
        pr.userData.baseY = y;
        pr.userData.ph = i * 1.5;
        prisms.push(pr); group.add(pr);
      });

      const metalRing = new THREE.Mesh(new THREE.TorusGeometry(66, 0.45, 12, 112), goldEdgeMat);
      metalRing.position.set(0, 0, -125);
      metalRing.rotation.set(0.5, 0.3, 0);
      group.add(metalRing);

      update = (t) => {
        metalRing.rotation.z = t * 0.22;
        s1.mat.size = (2.8 + Math.max(0, Math.sin(t * 7)) * 0.6) * (isMobile ? 1.35 : 1);
        s2.mat.size = (3.8 + Math.max(0, Math.sin(t * 10 + 2)) * 0.7) * (isMobile ? 1.35 : 1);
        [s1, s2].forEach((L, li) => {
          const p = L.pts.geometry.attributes.position;
          for (let i = 0; i < p.count; i++) {
            let y = p.getY(i) + (li === 0 ? 0.14 : 0.09);
            if (y > 86) y = -86;
            p.setXYZ(i, p.getX(i) + Math.sin(t * 0.5 + i) * 0.03, y, p.getZ(i));
          }
          p.needsUpdate = true;
        });
        prisms.forEach(pr => {
          pr.rotation.x = t * 0.38 + pr.userData.ph;
          pr.rotation.y = t * 0.52 + pr.userData.ph;
          pr.position.y = pr.userData.baseY + Math.sin(t * 0.9 + pr.userData.ph) * 4;
        });
      };
    } else {
      // ELEMEN TANAH: Debu Oker-Emas + Cincin Rune Holografik Berputar + Monolit Kristal di Tepi Luar
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) pos.set(peripheralPoint(44, 122, 160, -60, -180), i * 3);
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const dMat = new THREE.PointsMaterial({ color: 0xe2b278, map: glowTex, size: 3.4 * (isMobile ? 1.35 : 1), transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false });
      dMat.userData.base = 0.68;
      const dust = new THREE.Points(g, dMat);
      group.add(dust);

      // Cincin rune polar holografik (GLSL)
      const runeMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: [
          "uniform float uTime; uniform float uFade; varying vec2 vUv;",
          "void main(){",
          "  vec2 p = vUv - 0.5; float r = length(p); float a = atan(p.y, p.x);",
          "  float ring = smoothstep(0.49, 0.46, r) * smoothstep(0.36, 0.39, r);",
          "  float seg = step(0.35, fract((a / 6.28318) * 24.0 + uTime * 0.08));",
          "  float pulse = 0.65 + 0.35 * sin(a * 6.0 - uTime * 1.4);",
          "  vec3 col = mix(vec3(0.86, 0.66, 0.38), vec3(0.98, 0.89, 0.64), pulse);",
          "  gl_FragColor = vec4(col, ring * seg * 0.42 * uFade);",
          "}"
        ].join("\n")
      });
      runeMat.userData.fadeUniform = "uFade";
      const runeDisc = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), runeMat);
      runeDisc.position.set(0, -34, -120);
      runeDisc.rotation.x = -Math.PI * 0.42;
      group.add(runeDisc);

      // Monolit kristal amber khusus di sisi luar kiri/kanan (tidak pernah menutupi teks!)
      const monoMat = new THREE.MeshStandardMaterial({
        color: 0xc99652, metalness: 0.65, roughness: 0.34, envMapIntensity: 1.2, emissive: 0x2a1a07, transparent: true, opacity: 0.72
      });
      monoMat.userData.base = 0.72;
      const monos = [];
      [[-88, 12, -104], [90, 16, -106], [-80, -30, -118], [82, -26, -116]].forEach(([x, y, z], i) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.8, 12, 6), monoMat);
        m.position.set(x, y, z);
        m.rotation.set(0.25, i, 0.15 * (i % 2 ? 1 : -1));
        m.userData.baseY = y; m.userData.ph = i * 1.8;
        monos.push(m); group.add(m);
      });

      update = (t) => {
        runeMat.uniforms.uTime.value = t;
        runeDisc.rotation.z = t * 0.08;
        const p = dust.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) + 0.08;
          if (y > 85) y = -85;
          p.setXYZ(i, p.getX(i) + Math.sin(t * 0.4 + i) * 0.025, y, p.getZ(i));
        }
        p.needsUpdate = true;
        monos.forEach(m => {
          m.position.y = m.userData.baseY + Math.sin(t * 0.6 + m.userData.ph) * 3.5;
          m.rotation.y = t * 0.18 + m.userData.ph;
        });
      };
    }

    group.userData.update = update;
    return group;
  }

  function setElement(slug) {
    elemTarget = slug;
    if (!ELEM_CONF[slug]) slug = "logam";
    if (slug === elemCurrentSlug && elemCurrent) return;
    const next = buildElementGroup(slug);
    applyFade(next, 0);
    elemGroup.add(next);
    startFade(next, 1);
    const old = elemCurrent;
    if (old) startFade(old, 0, () => { elemGroup.remove(old); disposeGroup(old); });
    elemCurrent = next; elemCurrentSlug = slug;
  }
  elemCurrent = buildElementGroup("logam");
  applyFade(elemCurrent, 1);
  elemGroup.add(elemCurrent);
  elemCurrentSlug = "logam";

  /* ---------- Bab 6: Geometri Suci + Polihedron Platonik + Angka 3D Ekstrusi ---------- */
  const geoGroup = new THREE.Group(); scene.add(geoGroup);
  let polyOuter = null, polyInner = null, numberMesh = null;
  {
    const mat = new THREE.LineBasicMaterial({ color: 0xe6c278, transparent: true, opacity: 0.42 });
    const circle = (x, y, r) => new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 65 }, (_, i) => { const a = i / 64 * Math.PI * 2; return new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, -6); })
      ), mat
    );
    const R = 17;
    geoGroup.add(circle(0, 0, R));
    for (let ring = 1; ring <= 2; ring++) {
      for (let i = 0; i < 6 * ring; i++) {
        const a = (i / (6 * ring)) * Math.PI * 2 + (ring % 2 ? 0 : Math.PI / (6 * ring));
        geoGroup.add(circle(Math.cos(a) * R * ring, Math.sin(a) * R * ring, R));
      }
    }
    polyOuter = new THREE.Mesh(
      new THREE.IcosahedronGeometry(34, 0),
      new THREE.MeshBasicMaterial({ color: 0x2be4dc, wireframe: true, transparent: true, opacity: 0.28 })
    );
    polyInner = new THREE.Mesh(
      new THREE.OctahedronGeometry(24, 0),
      new THREE.MeshBasicMaterial({ color: 0xe6c278, wireframe: true, transparent: true, opacity: 0.34 })
    );
    geoGroup.add(polyOuter, polyInner);
    geoGroup.position.set(0, 6, -92);
    geoGroup.visible = false;
  }
  function setNumber(n) {
    new FontLoader().load("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_regular.typeface.json", (font) => {
      if (numberMesh && numberMesh.parent) numberMesh.parent.remove(numberMesh);
      const geo = new TextGeometry(String(n), { font, size: 16, depth: 3.2, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.35, bevelSegments: 3 });
      geo.center();
      numberMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        color: 0xf8e6b8, metalness: 0.96, roughness: 0.2, envMapIntensity: 1.6, emissive: 0x3b2a09
      }));
      numberMesh.position.set(0, 0, 4);
      geoGroup.add(numberMesh);
    });
  }
  setNumber(4);

  /* ---------- Bab 7: Kartu Tarot Nama 3D Foil Iridesen + Cincin Arkana ---------- */
  const cardGroup = new THREE.Group(); scene.add(cardGroup);
  let cardMesh = null, cardFoilMat = null, cardGlow = null, cardHalo = null;
  function buildCard(slug) {
    if (cardMesh) cardGroup.remove(cardMesh);
    if (cardGlow) cardGroup.remove(cardGlow);
    if (cardHalo) cardGroup.remove(cardHalo);
    const fIdx = foilMats.indexOf(cardFoilMat);
    if (fIdx >= 0) foilMats.splice(fIdx, 1);

    cardFoilMat = foilMaterial(cardBackTex);
    new THREE.TextureLoader().load(ASSET_BASE + slug + ".webp", (t2) => {
      t2.colorSpace = THREE.SRGBColorSpace;
      cardFoilMat.uniforms.map.value = t2;
    });
    const back = foilMaterial(cardBackTex);
    cardMesh = new THREE.Mesh(new THREE.BoxGeometry(25, 43, 0.5), [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, cardFoilMat, back]);
    cardGroup.add(cardMesh);

    cardHalo = new THREE.Mesh(new THREE.TorusGeometry(32, 0.45, 12, 96), cyanRingMat);
    cardHalo.position.set(0, 0, -4);
    cardGroup.add(cardHalo);

    cardGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x2be4dc, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    cardGlow.scale.set(92, 126, 1);
    cardGlow.position.set(0, 2, -14);
    cardGroup.add(cardGlow);
    cardGroup.position.set(innerWidth >= 960 ? 58 : 0, 4, -92);
  }
  buildCard("the-emperor");
  cardGroup.visible = false;

  /* ---------- Bab 8: Panggung Astrolabe Holografik + 3 Kartu Foil 3D Interaktif ---------- */
  const tableGroup = new THREE.Group(); scene.add(tableGroup);
  const tableCards = [];
  let stageGridMat = null, stageRingA = null, stageRingB = null;
  {
    // Panggung holografik bundar (fade mulus di tepi, menyatu dengan tema — menggantikan platform abu-abu kaku!)
    stageGridMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: [
        "uniform float uTime; varying vec2 vUv;",
        "void main(){",
        "  vec2 p = vUv - 0.5; float r = length(p);",
        "  float fade = smoothstep(0.50, 0.16, r);",
        "  float rings = smoothstep(0.012, 0.0, abs(fract(r * 10.0 - uTime * 0.06) - 0.5));",
        "  float a = atan(p.y, p.x);",
        "  float spokes = smoothstep(0.025, 0.0, abs(sin(a * 6.0))) * smoothstep(0.48, 0.10, r);",
        "  vec3 cyan = vec3(0.17, 0.89, 0.86);",
        "  vec3 gold = vec3(0.90, 0.76, 0.47);",
        "  vec3 col = mix(cyan, gold, rings * 0.65);",
        "  float alpha = fade * (0.07 + rings * 0.28 + spokes * 0.14);",
        "  gl_FragColor = vec4(col, alpha);",
        "}"
      ].join("\n")
    });
    const stageDisc = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), stageGridMat);
    stageDisc.rotation.x = -Math.PI / 2.28;
    stageDisc.position.set(0, -44, -124);
    tableGroup.add(stageDisc);

    stageRingA = new THREE.Mesh(new THREE.TorusGeometry(96, 0.55, 12, 128), goldEdgeMat);
    stageRingA.rotation.x = -Math.PI / 2.28;
    stageRingA.position.set(0, -43.5, -124);
    stageRingB = new THREE.Mesh(new THREE.TorusGeometry(76, 0.4, 12, 112), cyanRingMat);
    stageRingB.rotation.x = -Math.PI / 2.28;
    stageRingB.position.set(0, -43.2, -124);
    tableGroup.add(stageRingA, stageRingB);

    for (let i = 0; i < 3; i++) {
      const foil = foilMaterial(cardBackTex);
      const backFoil = foilMaterial(cardBackTex);
      const c = new THREE.Mesh(new THREE.BoxGeometry(24, 41, 0.48), [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, foil, backFoil]);
      c.userData.tableIndex = i;
      c.userData.foilMat = foil;
      c.userData.ph = i * 2.1;
      c.position.set(-60 + i * 60, -14, -118 + Math.abs(i - 1) * 10);
      c.rotation.x = -0.28; c.rotation.z = 0.14 - i * 0.14;
      tableCards.push(c);
      tableGroup.add(c);

      // Halo energi lembut di panggung tepat di bawah tiap kartu
      const pad = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTex, color: i === 1 ? 0xe6c278 : 0x2be4dc, transparent: true, opacity: 0.34,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      pad.scale.set(58, 22, 1);
      pad.position.set(-60 + i * 60, -40, -116 + Math.abs(i - 1) * 10);
      tableGroup.add(pad);
    }
    tableGroup.visible = false;
  }

  function setThreeTarot(slugs) {
    if (!Array.isArray(slugs)) return;
    slugs.slice(0, 3).forEach((slug, i) => {
      const c = tableCards[i];
      if (!c || !c.userData.foilMat) return;
      c.userData.foilMat.uniforms.map.value = cardBackTex;
      new THREE.TextureLoader().load(ASSET_BASE + slug + ".webp", (t2) => {
        t2.colorSpace = THREE.SRGBColorSpace;
        c.userData.foilMat.uniforms.map.value = t2;
      });
    });
  }

  /* ---------- Interaksi Pointer & State Kamera ---------- */
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(0, 0);
  let px = 0, py = 0, tpx = 0, tpy = 0;
  let userRotY = 0, userRotX = 0, velY = 0, velX = 0;
  let dragging = false, dragMoved = 0, dragStartX = 0, dragStartY = 0, lastPX = 0, lastPY = 0, dragIs3D = false, dragDecided = false;
  let hovered = null;

  /* ---------- API Publik untuk app.js (kontrak tetap + setThreeTarot) ---------- */
  let chapter = 0;
  window.FUTURE3D = {
    setChapter(i) {
      chapter = i;
      userRotY = 0; userRotX = 0; velY = 0; velX = 0; hovered = null;
      heroGroup.visible = i === 0 || i === 9;
      floatCards.visible = i === 0 || i === 9;
      synthGroup.visible = i === 1;
      consGroup.visible = i === 2;
      consAstrolabe.visible = i === 2;
      medalGroup.visible = i === 3;
      wetonGroup.visible = i === 4;
      elemGroup.visible = i === 5 || i === 1;
      geoGroup.visible = i === 6;
      cardGroup.visible = i === 7;
      tableGroup.visible = i === 8;
      if ((i === 5 || i === 1) && elemTarget && elemTarget !== elemCurrentSlug) setElement(elemTarget);
    },
    setZodiac(slug) { consCenter = buildConstellation(slug) || consCenter; },
    setShio(slug) { if (SHIO_CHAR[slug] && medalGroup.userData.setChar) medalGroup.userData.setChar(SHIO_CHAR[slug]); },
    setTarot(slug) { buildCard(slug); },
    setThreeTarot(slugs) { setThreeTarot(slugs); },
    setNumber(n) { setNumber(n); },
    setWeton(neptu) { wetonGroup.userData.neptu = neptu; },
    setElement(slug) { setElement(slug); },
  };
  window.FUTURE3D.setChapter(0);

  const heroMeshes = () => {
    const list = [];
    if (chapter === 7 && cardMesh) list.push({ m: cardMesh, kind: "card7" });
    else if (chapter === 8) tableCards.forEach((m) => list.push({ m, kind: "table", index: m.userData.tableIndex }));
    else if (chapter === 3 && medalCoin) list.push({ m: medalCoin, kind: "medal" });
    else if (chapter === 0 || chapter === 9) floatCards.children.forEach((m, i) => list.push({ m, kind: "float", index: i }));
    return list;
  };
  const isInteractiveTarget = (el) => !!(el && el.closest && el.closest("a,button,input,select,textarea,.tarot-card,.field,.read-form,.panel,.surat,.numo-card,.topbar,.chapter-nav"));

  if (!RM) {
    addEventListener("pointermove", (e) => {
      tpx = e.clientX / innerWidth - 0.5;
      tpy = e.clientY / innerHeight - 0.5;
      pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      if (dragging) {
        const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
        lastPX = e.clientX; lastPY = e.clientY; dragMoved += Math.abs(dx) + Math.abs(dy);
        if (!dragDecided && e.pointerType !== "mouse") {
          const tx2 = Math.abs(e.clientX - dragStartX), ty2 = Math.abs(e.clientY - dragStartY);
          if (tx2 > 12 || ty2 > 12) { dragDecided = true; dragIs3D = tx2 > ty2 * 1.5; }
        }
        if (!dragIs3D) return;
        userRotY = Math.max(-0.38, Math.min(0.38, userRotY + dx * 0.002));
        userRotX = Math.max(-0.3, Math.min(0.3, userRotX + dy * 0.0015));
        velY = Math.max(-0.025, Math.min(0.025, dx * 0.002));
        velX = Math.max(-0.02, Math.min(0.02, dy * 0.0015));
      }
    }, { passive: true });
    addEventListener("pointerdown", (e) => {
      if (isInteractiveTarget(e.target)) return;
      dragging = true; dragMoved = 0; dragStartX = e.clientX; dragStartY = e.clientY; lastPX = e.clientX; lastPY = e.clientY;
      dragDecided = false; dragIs3D = e.pointerType === "mouse";
    });
    addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      if (dragMoved < 6) {
        pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(heroMeshes().map((h) => h.m), false);
        if (hits.length) {
          const hit = heroMeshes().find((h) => h.m === hits[0].object);
          if (hit && hit.kind === "table") {
            const dom = document.querySelectorAll("#tarotRow .tarot-card")[hit.index];
            if (dom) dom.click();
          } else if (hit) {
            hit.m.userData.pulse = 1;
          }
        }
      }
      dragIs3D = false;
    });
  }

  /* ---------- Loop Animasi 60 FPS ---------- */
  const clock = new THREE.Clock();
  let paused = false;
  document.addEventListener("visibilitychange", () => { paused = document.hidden; });
  const CAM_Z = { 0: 132, 1: 112, 3: 126, 4: 130, 5: 124, 6: 130, 7: 116, 8: 150, 9: 136 };

  function tick() {
    requestAnimationFrame(tick);
    if (paused) return;
    const t = clock.getElapsedTime();

    if (!RM) {
      // Lampu studio PBR mengorbit lembut agar kilau logam selalu hidup
      goldLight.position.set(Math.cos(t * 0.35) * 90, 42 + Math.sin(t * 0.25) * 22, 45);
      cyanLight.position.set(Math.sin(t * 0.28) * -90, -24 + Math.cos(t * 0.3) * 18, 30);

      skyGroup.rotation.y = t * 0.005 + chapter * 0.14;

      if (heroGroup.visible) {
        heroRings[0].rotation.z = t * 0.12;
        heroRings[1].rotation.z = -t * 0.18;
        heroRings[2].rotation.y = t * 0.09;
        floatCards.children.forEach((c) => {
          c.position.y = c.userData.baseY + Math.sin(t * 0.85 + c.userData.ph) * 3.2;
          c.rotation.y += 0.003;
        });
      }
      if (synthGroup.visible) {
        synthGroup.rotation.z = t * 0.06;
        synthGroup.rotation.y = Math.sin(t * 0.2) * 0.25;
      }
      if (consGroup.visible) {
        consAstrolabe.rotation.z = t * 0.08;
        consAstrolabe.rotation.y = Math.sin(t * 0.22) * 0.22;
        if (consLineMat) consLineMat.opacity = 0.58 + Math.sin(t * 2.2) * 0.22;
        consStarSprites.forEach((spr) => {
          const s = 30 + Math.sin(t * 2.6 + spr.userData.ph) * 8;
          spr.scale.set(s, s, 1);
        });
      }
      if (medalGroup.visible) {
        medalPivot.rotation.y = t * 0.58;
        medalPivot.rotation.x = Math.sin(t * 0.7) * 0.16;
        medalOuterRing.rotation.z = t * 0.42;
        medalInnerRing.rotation.z = -t * 0.56;
        if (medalSparks) medalSparks.rotation.y = t * 0.35;
        medalGroup.position.y = 6 + Math.sin(t * 0.9) * 2.5;
      }
      if (wetonGroup.visible) {
        wetonOuter.rotation.z = t * 0.16;
        wetonInner.rotation.z = -t * 0.24;
        if (wetonCore) { wetonCore.rotation.x = t * 0.4; wetonCore.rotation.y = t * 0.5; }
      }
      if (geoGroup.visible) {
        geoGroup.rotation.z = t * 0.05;
        if (polyOuter) { polyOuter.rotation.x = t * 0.18; polyOuter.rotation.y = t * 0.24; }
        if (polyInner) { polyInner.rotation.x = -t * 0.25; polyInner.rotation.z = t * 0.2; }
        if (numberMesh) { numberMesh.rotation.y = Math.sin(t * 0.65) * 0.35; }
      }
      if (cardGroup.visible) {
        cardGroup.rotation.y = Math.sin(t * 0.65) * 0.26;
        cardGroup.rotation.x = Math.sin(t * 0.45) * 0.12;
        cardGroup.position.y = 4 + Math.sin(t * 0.85) * 2.4;
        if (cardHalo) cardHalo.rotation.z = t * 0.3;
      }
      if (tableGroup.visible) {
        if (stageGridMat) stageGridMat.uniforms.uTime.value = t;
        if (stageRingA) stageRingA.rotation.z = t * 0.12;
        if (stageRingB) stageRingB.rotation.z = -t * 0.18;
        tableCards.forEach((c, i) => {
          c.position.y = -14 + Math.sin(t * 0.95 + i * 1.4) * 1.8;
          c.rotation.y = Math.sin(t * 0.55 + c.userData.ph) * 0.22;
        });
      }
    }

    foilMats.forEach(m => {
      m.uniforms.uTime.value = t;
      m.uniforms.uMouse.value.set(px, py);
    });

    // Cross-fade halus antar elemen (650 ms)
    const now = performance.now();
    for (let i = fades.length - 1; i >= 0; i--) {
      const f = fades[i];
      const p = Math.min(1, (now - f.t0) / f.dur);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const k = f.k + (f.to - f.k) * e;
      applyFade(f.group, k);
      if (p >= 1) { applyFade(f.group, f.to); fades.splice(i, 1); if (f.onDone) f.onDone(); }
    }

    // Kamera + tilt pointer + orbit seret + hover raycast
    if (!RM) {
      px += (tpx - px) * 0.06; py += (tpy - py) * 0.06;
      if (!dragging) {
        userRotY = Math.max(-0.38, Math.min(0.38, userRotY + velY)); velY *= 0.86;
        userRotX = Math.max(-0.3, Math.min(0.3, userRotX + velX)); velX *= 0.86;
        if (Math.abs(velY) < 0.0004) velY = 0;
        if (Math.abs(velX) < 0.0004) velX = 0;
      }
      raycaster.setFromCamera(pointerNDC, camera);
      const all = heroMeshes();
      const hits = raycaster.intersectObjects(all.map((h) => h.m), false);
      const hitNow = hits.length ? all.find((h) => h.m === hits[0].object) : null;
      if (hitNow !== hovered) hovered = hitNow;
      all.forEach(({ m }) => {
        const target = (hovered && hovered.m === m) ? 1.24 : 1;
        const s = m.scale.x + (target - m.scale.x) * 0.12;
        m.scale.set(s, s, s);
        if (m.userData.pulse) {
          m.userData.pulse = Math.max(0, m.userData.pulse - 0.04);
          const p = 1 + m.userData.pulse * 0.14;
          m.scale.set(s * p, s * p, s * p);
        }
      });
      if (cardGlow) {
        cardGlow.material.opacity = 0.22 + (hovered && hovered.kind === "card7" ? 0.36 : 0);
        const gs = (hovered && hovered.kind === "card7") ? 1.22 : 1;
        cardGlow.scale.set(92 * gs, 126 * gs, 1);
      }
    }

    const lookPt = new THREE.Vector3(0, 0, -60);
    const orbitTarget = (v) => {
      const off = v.clone().sub(lookPt);
      const co = Math.cos(userRotY), si = Math.sin(userRotY);
      const ox = off.x * co - off.z * si, oz = off.x * si + off.z * co;
      off.x = ox; off.z = oz; off.y += userRotX * 38;
      return lookPt.clone().add(off);
    };
    const camK = dragging ? 0.15 : 0.06;
    if (chapter === 2 && consCenter) {
      camera.position.lerp(orbitTarget(new THREE.Vector3(consCenter.x * 0.42 + px * 18, consCenter.y * 0.42 - py * 12, 560)), 0.05);
    } else {
      const z = CAM_Z[chapter] != null ? CAM_Z[chapter] : 132;
      camera.position.lerp(orbitTarget(new THREE.Vector3(Math.sin(t * 0.08 + chapter) * 12 + px * 16, Math.cos(t * 0.06) * 7 - py * 10, z)), camK);
    }
    camera.lookAt(0, 0, -60);

    if (elemCurrent && elemGroup.visible && !RM && elemCurrent.userData.update) elemCurrent.userData.update(t);
    composer.render();
  }
  tick();

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    if (cardGroup) cardGroup.position.x = innerWidth >= 960 ? 58 : 0;
    if (medalGroup) medalGroup.position.x = innerWidth >= 960 ? 54 : 0;
    if (wetonGroup) wetonGroup.position.x = innerWidth >= 960 ? 44 : 0;
  });
})();
