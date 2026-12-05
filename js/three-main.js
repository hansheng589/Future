/* FUTURE — js/three-main.js · grafis 3D (Three.js 0.170, importmap jsdelivr).
   Langit bintang nyata (HYG mag≤5.5), konstelasi IAU, medali shio (PBR + environment map),
   kartu tarot dengan shader foil yang bergeser mengikuti sudut pandang, efek elemen spesifik
   (Api: bara + haze panas · Air: gelombang + caustic · Kayu: daun bervariasi ·
   Logam: percikan berkedip + pecahan memantul · Tanah: debu + batu melayang), geometri suci, bloom.
   Semua gerakan pasif (rotasi/drift mengikuti waktu) sesuai blueprint v2.
   Fallback: bila WebGL gagal, latar CSS (#stars/.aurora) tetap tampil. */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ASSET_BASE: direktori aset relatif terhadap file modul ini (js/), bukan root
// domain — agar tekstur tetap termuat di hosting mana pun, termasuk subpath.
const ASSET_BASE = new URL("../assets/tarot/", import.meta.url).href;

(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mount = document.getElementById("bg3d");
  const STARS = (globalThis.FUTURE_STARS || {});
  const isMobile = matchMedia("(max-width: 720px)").matches || /Android|iPhone/i.test(navigator.userAgent);
  // HP lemah: kurangi beban (bloom dimatikan, partikel sudah setengah)
  const weakDevice = isMobile && navigator.deviceMemory && navigator.deviceMemory <= 2;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  } catch (e) { console.warn("WebGL tidak tersedia — fallback CSS aktif.", e); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07080f, 0.0016);
  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 4000);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), isMobile ? 0.55 : 0.9, 0.85, 0.15);
  if (!weakDevice) composer.addPass(bloom);

  /* ---------- Environment map (PBR: medali, pecahan, tepi kartu) ---------- */
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    if ("environmentIntensity" in scene) scene.environmentIntensity = 0.5;
    pmrem.dispose();
  } catch (e) { /* env opsional — material tetap tampil lewat emissive */ }

  /* ---------- Langit: bintang nyata HYG (RA/Dec → bola) ---------- */
  const bvColor = (bv) => {
    if (bv == null || isNaN(bv)) return new THREE.Color(1, 1, 1);
    const x = Math.max(-0.4, Math.min(2.0, bv));
    const r = 1, g = 0.72 + 0.28 * Math.min(1, x * -1.2 + 0.5), b = 0.4 + 0.6 * Math.min(1, x * -2.5 + 0.5);
    return new THREE.Color(Math.min(1, r), Math.max(0.35, Math.min(1, x < 0 ? 1 : g * (1 - x * 0.25))), Math.max(0.16, x < 0 ? 1 : b * (1 - x * 0.4)));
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
      const lum = Math.pow(Math.max(0.18, (5.6 - s[2]) / 5.6), 1.1);
      col.set([c.r * lum, c.g * lum, c.b * lum], i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 2.6, vertexColors: true, transparent: true, opacity: 0.95, sizeAttenuation: true, depthWrite: false });
    skyGroup.add(new THREE.Points(g, m));
  }
  // Kartu tarot melayang di bab 0 (siluet emas, tepi PBR memantul)
  const floatCards = new THREE.Group(); skyGroup.add(floatCards);
  const goldEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd4af6a, metalness: 1, roughness: 0.25, envMapIntensity: 1.4, emissive: 0x33250c });
  for (let i = 0; i < 5; i++) {
    const card = new THREE.Mesh(new THREE.BoxGeometry(10, 17, 0.25), goldEdgeMat);
    card.position.set(-90 + i * 46, 20 + (i % 3) * 26, -120 - i * 30);
    card.rotation.set(0.12, 0.5 - i * 0.2, 0.05);
    floatCards.add(card);
  }

  /* ---------- Konstelasi zodiak (garis IAU + label bintang) ---------- */
  const CONS_MAP = { aries: "Ari", taurus: "Tau", gemini: "Gem", cancer: "Cnc", leo: "Leo", virgo: "Vir", libra: "Lib", scorpio: "Sco", sagittarius: "Sgr", capricorn: "Cap", aquarius: "Aqr", pisces: "Pis" };
  const consGroup = new THREE.Group(); scene.add(consGroup);
  let consLines = null, consLabels = [];
  function buildConstellation(slug) {
    consGroup.clear(); consLabels = [];
    const key = CONS_MAP[slug]; if (!key || !STARS.zodiacLines || !STARS.zodiacLines[key]) return;
    const mat = new THREE.LineBasicMaterial({ color: 0xd4af6a, transparent: true, opacity: 0.85 });
    const R = 1550; const center = new THREE.Vector3();
    STARS.zodiacLines[key].forEach(line => {
      const pts = line.map(([ra, dec]) => spherePos(ra, dec, R));
      pts.forEach(p => center.add(p));
      consGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    });
    center.divideScalar(Math.max(1, STARS.zodiacLines[key].flat().length));
    (STARS.named || []).filter(s => s.con === key && s.mag < 2.6).slice(0, 6).forEach(s => {
      const p = spherePos(s.ra, s.dec, R);
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64;
      const cx = cv.getContext("2d"); cx.font = "26px Georgia"; cx.fillStyle = "#f2dfa7";
      cx.textAlign = "center"; cx.fillText(s.n, 128, 40);
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.95 }));
      spr.position.copy(p.multiplyScalar(1.03)); spr.scale.set(90, 22, 1);
      consGroup.add(spr); consLabels.push(spr);
    });
    return center;
  }
  let consCenter = buildConstellation("taurus");
  consGroup.visible = false;

  /* ---------- Medali shio: koin emas PBR + ukiran relief ---------- */
  const medalGroup = new THREE.Group(); scene.add(medalGroup);
  let medalCoin = null;
  {
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xd4af6a, metalness: 1.0, roughness: 0.28, envMapIntensity: 1.6, emissive: 0x241a06 });
    medalCoin = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 5, 96), coinMat);
    medalGroup.add(medalCoin);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(27, 1.6, 16, 96), new THREE.MeshStandardMaterial({ color: 0xf2dfa7, metalness: 1, roughness: 0.2, envMapIntensity: 1.6, emissive: 0x3a2c10 }));
    medalGroup.add(ring);
    // Ukiran karakter cabang bumi → relief (bump + emissive map dari kanvas)
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const cx = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    let char = "子";
    const draw = (c) => { cx.fillStyle = "#000"; cx.fillRect(0, 0, 256, 256); cx.fillStyle = "#e8c66a"; cx.font = "150px serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(c, 128, 134); tex.needsUpdate = true; };
    draw(char);
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xcfa055, metalness: 0.95, roughness: 0.3, envMapIntensity: 1.5, bumpMap: tex, bumpScale: 1.4, emissiveMap: tex, emissive: 0x59401a });
    const face1 = new THREE.Mesh(new THREE.CircleGeometry(24, 64), faceMat);
    face1.position.y = 2.6; face1.rotation.x = -Math.PI / 2;
    const face2 = face1.clone(); face2.position.y = -2.6; face2.rotation.x = Math.PI / 2;
    medalGroup.add(face1, face2);
    medalGroup.userData.setChar = (c) => { char = c || char; draw(char); };
    medalGroup.position.set(0, 6, -70);
    medalGroup.visible = false;
  }
  const SHIO_CHAR = { tikus: "子", kerbau: "丑", macan: "寅", kelinci: "卯", naga: "辰", ular: "巳", kuda: "午", kambing: "未", monyet: "申", ayam: "酉", anjing: "戌", babi: "亥" };

  /* ---------- Lingkaran pancawara (weton) + tekstur batik ---------- */
  const wetonGroup = new THREE.Group(); scene.add(wetonGroup);
  {
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x9a7b3c, metalness: 0.85, roughness: 0.4, envMapIntensity: 0.9 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.TorusGeometry(5.5, 1.3, 10, 48), ringMat);
      dot.position.set(Math.cos(a) * 60, Math.sin(a) * 60, -40);
      wetonGroup.add(dot);
    }
    const inner = new THREE.Mesh(new THREE.TorusGeometry(38, 1.1, 10, 96), new THREE.MeshStandardMaterial({ color: 0xd4af6a, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2, emissive: 0x2a1f08 }));
    wetonGroup.add(inner);
    // Tekstur batik (motif kawung) di belakang lingkaran — kanvas prosedural
    const bcv = document.createElement("canvas"); bcv.width = bcv.height = 512;
    const bx = bcv.getContext("2d");
    bx.fillStyle = "rgba(0,0,0,0)"; bx.clearRect(0, 0, 512, 512);
    bx.strokeStyle = "rgba(212,175,106,.55)"; bx.lineWidth = 2.4;
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 8; gx++) {
      const ox = gx * 64 + (gy % 2 ? 32 : 0), oy = gy * 64;
      for (let k = 0; k < 4; k++) {
        const ax = [0, 1, 0, -1][k] * 26, ay = [1, 0, -1, 0][k] * 26;
        bx.beginPath(); bx.ellipse(ox + ax * 0.6, oy + ay * 0.6, 26, 26, 0, 0, Math.PI * 2); bx.stroke();
        bx.beginPath(); bx.ellipse(ox + ax * 0.6, oy + ay * 0.6, 9, 9, 0, 0, Math.PI * 2); bx.stroke();
      }
    }
    const batikMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bcv), transparent: true, opacity: 0.16, depthWrite: false });
    const batik = new THREE.Mesh(new THREE.PlaneGeometry(230, 230), batikMat);
    batik.position.set(0, 4, -84);
    wetonGroup.add(batik);
    wetonGroup.position.set(0, 4, -60);
    wetonGroup.visible = false;
  }

  /* ---------- Tekstur bersama (glow bulat, daun, bayangan) ---------- */
  const glowTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d").createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    const cx = cv.getContext("2d"); cx.fillStyle = g; cx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(cv);
  })();
  const leafTex = (angle, hue) => (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const cx = cv.getContext("2d");
    cx.translate(32, 32); cx.rotate(angle);
    cx.fillStyle = hue; cx.beginPath(); cx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(-26, 0); cx.lineTo(26, 0); cx.stroke();
    return new THREE.CanvasTexture(cv);
  })();
  /* Tekstur punggung kartu prosedural — dipakai kartu 3D kalau gambar webp belum ada di repo,
     supaya kartu tidak jadi kotak hitam polos. Kalau webp berhasil dimuat, tekstur asli menggantikannya. */
  const cardBackTex = (() => {
    const cv = document.createElement("canvas"); cv.width = 300; cv.height = 520;
    const cx = cv.getContext("2d");
    cx.fillStyle = "#1a2340"; cx.fillRect(0, 0, 300, 520);
    const rg = cx.createRadialGradient(150, 260, 40, 150, 260, 300);
    rg.addColorStop(0, "rgba(212,175,106,0.30)"); rg.addColorStop(1, "rgba(212,175,106,0)");
    cx.fillStyle = rg; cx.fillRect(0, 0, 300, 520);
    cx.strokeStyle = "rgba(212,175,106,.9)"; cx.lineWidth = 4; cx.strokeRect(14, 14, 272, 492);
    cx.strokeStyle = "rgba(212,175,106,.45)"; cx.lineWidth = 1.5; cx.strokeRect(26, 26, 248, 468);
    cx.fillStyle = "#d4af6a"; cx.font = "120px serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
    cx.shadowColor = "rgba(212,175,106,.8)"; cx.shadowBlur = 24; cx.fillText("✦", 150, 250); cx.shadowBlur = 0;
    cx.font = "34px serif"; cx.fillText("✦", 52, 62); cx.fillText("✦", 248, 62); cx.fillText("✦", 52, 458); cx.fillText("✦", 248, 458);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  })();
  const shadowTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const g = cv.getContext("2d").createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    const cx = cv.getContext("2d"); cx.fillStyle = g; cx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  })();

  /* ---------- Shader foil kartu tarot (kilau bergeser mengikuti sudut pandang) ---------- */
  const foilMaterial = (tex) => new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTime: { value: 0 }, uFade: { value: 1 } },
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
      "uniform sampler2D map; uniform float uTime; uniform float uFade;",
      "varying vec2 vUv; varying vec3 vN; varying vec3 vP;",
      "void main(){",
      "  vec3 V = normalize(cameraPosition - vP);",
      "  float ndv = clamp(dot(normalize(vN), V), 0.0, 1.0);",
      "  float fres = pow(1.0 - ndv, 2.2);", // kilau memuncul di tepi sesuai sudut
      "  float streak = 0.5 + 0.5 * sin(vUv.x * 34.0 + vUv.y * 70.0 + uTime * 0.55 + ndv * 7.0);",
      "  vec3 gold = vec3(0.949, 0.874, 0.655);",
      "  vec3 tex = texture2D(map, vUv).rgb;",
      "  vec3 col = tex + gold * fres * (0.30 + 0.70 * streak) * 0.55;",
      "  gl_FragColor = vec4(col, uFade);",
      "  #include <tonemapping_fragment>",
      "  #include <colorspace_fragment>",
      "}"
    ].join("\n")
  });
  const foilMats = []; // uTime diperbarui di loop

  /* ---------- Efek elemen — spesifik per Wu Xing ---------- */
  const ELEM_CONF = {
    api: { n: 900 }, air: { n: 900 }, kayu: { n: 700 }, logam: { n: 700 }, tanah: { n: 600 }
  };
  const elemGroup = new THREE.Group(); scene.add(elemGroup);
  let elemCurrent = null, elemCurrentSlug = null, elemTarget = null;

  // Sistem cross-fade per grup (±600 ms) — faktor k diterapkan ke opacity/uFade semua anak.
  const fades = [];
  function startFade(group, to, onDone) {
    fades.push({ group, to, k: group.userData.fadeK == null ? (to === 1 ? 0 : 1) : group.userData.fadeK, t0: performance.now(), dur: 600, onDone });
  }
  function applyFade(group, k) {
    group.userData.fadeK = k;
    group.traverse(o => {
      const m = o.material; if (!m) return;
      if (m.userData && m.userData.fadeUniform) m.uniforms.uFade.value = k;
      else m.opacity = (m.userData && m.userData.base != null ? m.userData.base : 1) * k;
    });
  }
  function disposeGroup(group) {
    group.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && !o.material.userData.sharedTex) o.material.dispose(); // tekstur kanvas bersama tidak dibuang
    });
  }

  const planeShader = (fragBody, color, baseOpacity) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 }, uColor: { value: new THREE.Color(color) }, uA: { value: baseOpacity } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uTime; uniform float uFade; uniform vec3 uColor; uniform float uA; varying vec2 vUv;" + fragBody
  });

  function particleLayer(n, size, color, tex, opacity) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.5) * 260, (Math.random() - 0.5) * 170, -30 - Math.random() * 190], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color, map: tex, size: size * (isMobile ? 1.6 : 1), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    m.userData.base = opacity;
    return { pts: new THREE.Points(g, m), mat: m };
  }
  function driftUpdate(pointsArr, t, speedY, swayX) {
    for (const { pts } of pointsArr) {
      const p = pts.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i) + Math.sin(t * 0.6 + i * 0.37) * swayX;
        let y = p.getY(i) + speedY;
        if (y > 92) y = -86; else if (y < -86) y = 92;
        if (x > 130) x = -130; else if (x < -130) x = 130;
        p.setXYZ(i, x, y, p.getZ(i));
      }
      p.needsUpdate = true;
    }
  }

  function buildElementGroup(slug) {
    const n = Math.round((ELEM_CONF[slug] || ELEM_CONF.logam).n * (isMobile ? 0.5 : 1));
    const group = new THREE.Group();
    const layers = [];
    let update = null;

    if (slug === "api") {
      // Bara naik (dua lapis: inti terang + hambururan) + lapisan haze panas di belakang
      const core = particleLayer(Math.round(n * 0.45), 1.3, 0xffd9a0, glowTex, 0.95);
      const glow = particleLayer(Math.round(n * 0.55), 2.6, 0xff6b1a, glowTex, 0.9);
      layers.push(core, glow); group.add(core.pts, glow.pts);
      const haze = planeShader(
        "void main(){ float w = sin(vUv.x*7.0+uTime*1.1)*0.4 + sin(vUv.y*11.0-uTime*0.8)*0.35 + sin((vUv.x+vUv.y)*9.0+uTime*0.5)*0.25; float a = smoothstep(0.15, 0.95, w*0.5+0.5) * uA * uFade; gl_FragColor = vec4(mix(vec3(0.55,0.12,0.02), vec3(1.0,0.45,0.1), w*0.5+0.5), a); }",
        0xff6b1a, 0.10);
      haze.userData.fadeUniform = "uFade";
      const hazeMesh = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), haze);
      hazeMesh.position.set(0, -10, -170);
      group.add(hazeMesh);
      update = (t) => {
        core.mat.size = (1.3 + Math.sin(t * 11) * 0.18) * (isMobile ? 1.6 : 1);
        glow.mat.size = (2.6 + Math.sin(t * 7 + 1.4) * 0.3) * (isMobile ? 1.6 : 1);
        haze.uniforms.uTime.value = t;
        driftUpdate(layers, t, 0.55, 0.05);
      };
    } else if (slug === "air") {
      // Tetes cahaya mengalir bergelombang + pola caustic di bawahnya
      const drop = particleLayer(n, 2.2, 0x38bdf8, glowTex, 0.9);
      layers.push(drop); group.add(drop.pts);
      const caustic = planeShader(
        "void main(){ float c = sin(vUv.x*14.0+uTime*0.9)*sin(vUv.y*9.0-uTime*1.2) + sin((vUv.x+vUv.y)*11.0+uTime*0.6)*0.8; float a = pow(max(0.0, c*0.5+0.5), 3.0) * uA * uFade; gl_FragColor = vec4(vec3(0.22,0.74,0.97), a); }",
        0x38bdf8, 0.22);
      caustic.userData.fadeUniform = "uFade";
      const cMesh = new THREE.Mesh(new THREE.PlaneGeometry(300, 150), caustic);
      cMesh.position.set(0, -52, -150); cMesh.rotation.x = -0.35;
      group.add(cMesh);
      update = (t) => {
        caustic.uniforms.uTime.value = t;
        // gelombang: ayunan horizontal berfasa per partikel
        const p = drop.pts.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let x = p.getX(i) + Math.sin(t * 1.2 + i * 0.13) * 0.09;
          let y = p.getY(i) + 0.18 + Math.cos(t * 0.8 + i * 0.09) * 0.03;
          if (y > 92) y = -86;
          if (x > 130) x = -130; else if (x < -130) x = 130;
          p.setXYZ(i, x, y, p.getZ(i));
        }
        p.needsUpdate = true;
      };
    } else if (slug === "kayu") {
      // Daun jatuh bervariasi: dua tekstur sudut & ukuran berbeda, jatuh + bergoyang
      const leafA = particleLayer(Math.round(n * 0.6), 3.6, 0x4ade80, leafTex(0.7, "rgba(96,230,150,.95)"), 0.9);
      const leafB = particleLayer(Math.round(n * 0.4), 2.4, 0x3cb86a, leafTex(-0.5, "rgba(70,200,120,.9)"), 0.85);
      layers.push(leafA, leafB); group.add(leafA.pts, leafB.pts);
      update = (t) => driftUpdate(layers, t, -0.22, 0.11); // jatuh pelan, goyang lebar
    } else if (slug === "logam") {
      // Percikan emas berkedip (dua lapis berkedal beda) + pecahan logam memantul
      const s1 = particleLayer(Math.round(n * 0.6), 1.8, 0xfacc15, glowTex, 0.95);
      const s2 = particleLayer(Math.round(n * 0.4), 2.6, 0xfde68a, glowTex, 0.85);
      layers.push(s1, s2); group.add(s1.pts, s2.pts);
      const shardMat = new THREE.MeshStandardMaterial({ color: 0xd4af6a, metalness: 1, roughness: 0.22, envMapIntensity: 1.7, transparent: true, opacity: 0.55, emissive: 0x2a1f08 });
      shardMat.userData.base = 0.55;
      const shards = [];
      for (let i = 0; i < 2; i++) {
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(1.5 + Math.random() * 1, 0), shardMat);
        sh.position.set(-95 + i * 190, -30 + (i % 2) * 55, -100 - i * 30);
        sh.userData.ph = i * 1.7;
        shards.push(sh); group.add(sh);
      }
      update = (t) => {
        s1.mat.size = (1.8 + Math.max(0, Math.sin(t * 13)) * 0.5) * (isMobile ? 1.6 : 1);
        s2.mat.size = (2.6 + Math.max(0, Math.sin(t * 17 + 2)) * 0.6) * (isMobile ? 1.6 : 1);
        driftUpdate(layers, t, 0.16, 0.04);
        shards.forEach(sh => { sh.rotation.x = t * 0.3 + sh.userData.ph; sh.rotation.y = t * 0.4 + sh.userData.ph; sh.position.y += Math.sin(t * 0.8 + sh.userData.ph) * 0.03; });
      };
    } else {
      // Tanah: debu halus + batu-batu melayang pelan
      const dust = particleLayer(n, 2.8, 0xd4a373, glowTex, 0.8);
      layers.push(dust); group.add(dust.pts);
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b5a44, metalness: 0.25, roughness: 0.85, envMapIntensity: 0.6, transparent: true, opacity: 0.6 });
      rockMat.userData.base = 0.6;
      const rocks = [];
      for (let i = 0; i < 5; i++) {
        const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(3 + Math.random() * 3, 0), rockMat);
        rk.position.set(-80 + i * 40, -30 + (i % 3) * 34, -60 - i * 26);
        rk.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        rk.userData.ph = i * 2.1;
        rocks.push(rk); group.add(rk);
      }
      update = (t) => {
        driftUpdate(layers, t, 0.06, 0.03);
        rocks.forEach(rk => {
          rk.position.y += Math.sin(t * 0.5 + rk.userData.ph) * 0.028;
          rk.rotation.y = t * 0.05 + rk.userData.ph;
          rk.rotation.x = Math.sin(t * 0.2 + rk.userData.ph) * 0.2;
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

  /* ---------- Geometri suci: Bunga Kehidupan + angka 3D ---------- */
  const geoGroup = new THREE.Group(); scene.add(geoGroup);
  {
    const mat = new THREE.LineBasicMaterial({ color: 0xd4af6a, transparent: true, opacity: 0.75 });
    const circle = (x, y, r) => new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 65 }, (_, i) => { const a = i / 64 * Math.PI * 2; return new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, 0); })),
      mat);
    const R = 17;
    geoGroup.add(circle(0, 0, R));
    for (let ring = 1; ring <= 2; ring++) {
      for (let i = 0; i < 6 * ring; i++) {
        const a = (i / (6 * ring)) * Math.PI * 2 + (ring % 2 ? 0 : Math.PI / (6 * ring));
        geoGroup.add(circle(Math.cos(a) * R * ring, Math.sin(a) * R * ring, R));
      }
    }
    geoGroup.position.set(0, 8, -70);
    geoGroup.visible = false;
  }
  let numberMesh = null;
  function setNumber(n) {
    new FontLoader().load("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_regular.typeface.json", (font) => {
      if (numberMesh && numberMesh.parent) numberMesh.parent.remove(numberMesh);
      const geo = new TextGeometry(String(n), { font, size: 16, depth: 3, curveSegments: 8 });
      geo.center();
      numberMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf2dfa7, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.4, emissive: 0x3a2c10 }));
      numberMesh.position.set(0, 8, -66);
      geoGroup.add(numberMesh);
    });
  }
  setNumber(4);

  /* ---------- Kartu tarot 3D (bab 7): foil + kilau + bayangan lembut ---------- */
  const cardGroup = new THREE.Group(); scene.add(cardGroup);
  let cardMesh = null, cardFoilMat = null, cardGlow = null;
  function buildCard(slug) {
    if (cardMesh) cardGroup.remove(cardMesh);
    if (cardGlow) cardGroup.remove(cardGlow);
    const fIdx = foilMats.indexOf(cardFoilMat);
    if (fIdx >= 0) foilMats.splice(fIdx, 1); // material foil kartu lama berhenti diperbarui
    cardFoilMat = foilMaterial(cardBackTex);
    new THREE.TextureLoader().load(ASSET_BASE + slug + ".webp", (t2) => { t2.colorSpace = THREE.SRGBColorSpace; cardFoilMat.uniforms.map.value = t2; });
    foilMats.push(cardFoilMat);
    const back = new THREE.MeshStandardMaterial({ color: 0x9a7b3c, metalness: 0.9, roughness: 0.35, envMapIntensity: 1.2 });
    const g = new THREE.BoxGeometry(26, 45, 0.4);
    cardMesh = new THREE.Mesh(g, [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, cardFoilMat, back]);
    cardGroup.add(cardMesh);
    // Kilau lembut di belakang kartu (bukti foil bergerak saat kartu berayun pasif)
    cardGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xd4af6a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    cardGlow.scale.set(85, 120, 1);
    cardGlow.position.set(0, 6, -12);
    cardGroup.add(cardGlow);
    cardGroup.position.set(innerWidth >= 900 ? 52 : 0, 6, -80);
  }
  buildCard("the-emperor");
  cardGroup.visible = false;

  /* ---------- Meja bab 8: 3 kartu dengan wajah foil + bayangan lembut ---------- */
  const tableGroup = new THREE.Group(); scene.add(tableGroup);
  const tableCards = [];
  {
    const table = new THREE.Mesh(new THREE.PlaneGeometry(400, 240), new THREE.MeshStandardMaterial({ color: 0x14101e, roughness: 0.85, metalness: 0.1, envMapIntensity: 0.4 }));
    table.rotation.x = -Math.PI / 2.35; table.position.set(0, -46, -130);
    tableGroup.add(table);
    for (let i = 0; i < 3; i++) {
      const foil = foilMaterial(cardBackTex);
      foil.uniforms.uFade.value = 1;
      new THREE.TextureLoader().load(ASSET_BASE + "wands-0" + (i + 2) + ".webp", (t2) => { t2.colorSpace = THREE.SRGBColorSpace; foil.uniforms.map.value = t2; });
      foilMats.push(foil);
      const backMat = new THREE.MeshStandardMaterial({ color: 0x6b5426, metalness: 0.8, roughness: 0.4, envMapIntensity: 1 });
      const c = new THREE.Mesh(new THREE.BoxGeometry(26, 45, 0.4), [goldEdgeMat, goldEdgeMat, goldEdgeMat, goldEdgeMat, foil, backMat]);
      c.userData.tableIndex = i;
      tableCards.push(c);
      c.position.set(-62 + i * 62, -14, -110 + i * 10);
      c.rotation.x = -0.35; c.rotation.z = 0.18 - i * 0.16;
      c.userData.ph = i * 2.1;
      tableGroup.add(c);
      // bayangan lembut di permukaan meja
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(46, 34), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false }));
      sh.rotation.copy(table.rotation);
      sh.position.set(-62 + i * 62, -33.5, -96 + i * 10);
      tableGroup.add(sh);
    }
    tableGroup.visible = false;
  }

  /* ---------- API untuk app.js (kontrak tetap) ---------- */
  let chapter = 0;
  window.FUTURE3D = {
    setChapter(i) {
      chapter = i;
      userRotY = 0; userRotX = 0; velY = 0; velX = 0; hovered = null;
      consGroup.visible = i === 2;
      medalGroup.visible = i === 3;
      wetonGroup.visible = i === 4;
      elemGroup.visible = i === 5;
      geoGroup.visible = i === 6;
      cardGroup.visible = i === 7;
      tableGroup.visible = i === 8;
      floatCards.visible = i === 0 || i === 9;
      if (i === 5 && elemTarget && elemTarget !== elemCurrentSlug) setElement(elemTarget);
    },
    setZodiac(slug) { consCenter = buildConstellation(slug) || consCenter; },
    setShio(slug) { if (SHIO_CHAR[slug] && medalGroup.userData.setChar) medalGroup.userData.setChar(SHIO_CHAR[slug]); },
    setTarot(slug) { buildCard(slug); },
    setNumber(n) { setNumber(n); },
    setWeton(neptu) { wetonGroup.userData.neptu = neptu; },
    setElement(slug) { setElement(slug); },
    debug() { const ag = activeGroup(); return { px: +px.toFixed(3), py: +py.toFixed(3), userRotY: +userRotY.toFixed(3), userRotX: +userRotX.toFixed(3), dragging, hovered: hovered ? hovered.kind : null, chapter, activeRotY: ag ? +ag.rotation.y.toFixed(3) : null, hoverScale: hovered ? +hovered.m.scale.x.toFixed(3) : null }; }
  };

  /* ---------- Tahap 3 — Interaksi pointer: tilt kamera, seret-putar + inersia, hover, ketuk ---------- */
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(0, 0);
  let px = 0, py = 0, tpx = 0, tpy = 0;          // tilt kamera (lerp halus)
  let userRotY = 0, userRotX = 0, velY = 0, velX = 0; // seret-putar + inersia
  let dragging = false, dragMoved = 0, dragStartX = 0, dragStartY = 0, lastPX = 0, lastPY = 0, dragIs3D = false, dragDecided = false;
  let hovered = null;
  const activeGroup = () => ({ 0: floatCards, 1: skyGroup, 2: consGroup, 3: medalGroup, 4: wetonGroup, 5: elemGroup, 6: geoGroup, 7: cardGroup, 8: tableGroup, 9: floatCards }[chapter] || skyGroup);
  /* Hanya mesh bab yang sedang tampil yang bisa di-hover/diketuk (mesh bab lain tak terlihat). */
  const heroMeshes = () => {
    const list = [];
    if (chapter === 7 && cardMesh) list.push({ m: cardMesh, kind: "card7" });
    else if (chapter === 8) tableCards.forEach((m) => list.push({ m, kind: "table", index: m.userData.tableIndex }));
    else if (chapter === 3 && medalCoin) list.push({ m: medalCoin, kind: "medal" });
    else if (chapter === 0 || chapter === 9) floatCards.children.forEach((m, i) => list.push({ m, kind: "float", index: i }));
    return list;
  };
  const isInteractiveTarget = (el) => !!(el && el.closest && el.closest("a,button,input,select,textarea,.tarot-card,.field,.read-form"));
  if (!RM) {
    addEventListener("pointermove", (e) => {
      tpx = e.clientX / innerWidth - 0.5; tpy = e.clientY / innerHeight - 0.5;
      pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      if (dragging) {
        const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
        lastPX = e.clientX; lastPY = e.clientY; dragMoved += Math.abs(dx) + Math.abs(dy);
        if (!dragDecided && e.pointerType !== "mouse") {
          const tx2 = Math.abs(e.clientX - dragStartX), ty2 = Math.abs(e.clientY - dragStartY);
          if (tx2 > 12 || ty2 > 12) { dragDecided = true; dragIs3D = tx2 > ty2 * 1.5; }
        }
        if (!dragIs3D) return;
        userRotY = Math.max(-0.35, Math.min(0.35, userRotY + dx * 0.002)); userRotX = Math.max(-0.3, Math.min(0.3, userRotX + dy * 0.0015));
        velY = Math.max(-0.025, Math.min(0.025, dx * 0.002)); velX = Math.max(-0.02, Math.min(0.02, dy * 0.0015));
      }
    }, { passive: true });
    addEventListener("pointerdown", (e) => {
      if (isInteractiveTarget(e.target)) return;
      e.preventDefault();
      dragging = true; dragMoved = 0; dragStartX = e.clientX; dragStartY = e.clientY; lastPX = e.clientX; lastPY = e.clientY;
      dragDecided = false; dragIs3D = e.pointerType === "mouse"; // mouse langsung; sentuh diputuskan dari arah gerak
    });
    addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      // Ketuk (bukan seret): raycast — kartu meja Bab 8 membalik kartu DOM yang sama; lainnya berdenyut.
      if (dragMoved < 6) {
        pointerNDC.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(heroMeshes().map((h) => h.m), false);
        if (hits.length) {
          const hit = heroMeshes().find((h) => h.m === hits[0].object);
          if (hit && hit.kind === "table") {
            const dom = document.querySelectorAll("#tarotRow .tarot-card")[hit.index];
            if (dom) dom.classList.toggle("flipped");
          } else if (hit) {
            hit.m.userData.pulse = 1; // denyut skala + kilau, diproses di tick
          }
        }
      }
      dragIs3D = false;
    });
  }

  /* ---------- Loop ---------- */
  const clock = new THREE.Clock();
  let paused = false;
  document.addEventListener("visibilitychange", () => { paused = document.hidden; });
  const CAM_Z = { 0: 130, 1: 94, 3: 128, 4: 128, 5: 124, 6: 128, 7: 112, 8: 152, 9: 136 };
  function tick() {
    requestAnimationFrame(tick);
    if (paused) return;
    const t = clock.getElapsedTime();
    if (!RM) {
      skyGroup.rotation.y = t * 0.006 + chapter * 0.14;
      floatCards.children.forEach((c, i) => { c.position.y += Math.sin(t * 0.7 + i) * 0.02; c.rotation.y += 0.002; });
      medalGroup.rotation.y = t * 0.5;
      wetonGroup.rotation.z = t * 0.12;
      geoGroup.rotation.z = t * 0.06;
      if (chapter === 7) { cardGroup.rotation.y = Math.sin(t * 0.6) * 0.2; cardGroup.rotation.x = Math.sin(t * 0.4) * 0.12; }
      if (chapter === 8) tableGroup.children.forEach((c, i) => { if (c.geometry && c.geometry.type === "BoxGeometry") { c.position.y = -14 + Math.sin(t * 0.9 + i) * 0.8; c.rotation.y = Math.sin(t * 0.5 + c.userData.ph) * 0.16; } });
    }
    foilMats.forEach(m => { m.uniforms.uTime.value = t; });

    // cross-fade elemen (±600 ms, eased)
    const now = performance.now();
    for (let i = fades.length - 1; i >= 0; i--) {
      const f = fades[i];
      const p = Math.min(1, (now - f.t0) / f.dur);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const k = f.k + (f.to - f.k) * e;
      applyFade(f.group, k);
      if (p >= 1) { applyFade(f.group, f.to); fades.splice(i, 1); if (f.onDone) f.onDone(); }
    }

    // Tahap 3 — tilt kamera mengikuti kursor (lerp) + rotasi pengguna (seret + inersia) + hover
    if (!RM) {
      px += (tpx - px) * 0.06; py += (tpy - py) * 0.06;
      if (!dragging) { userRotY = Math.max(-0.35, Math.min(0.35, userRotY + velY)); velY *= 0.85; userRotX += velX; velX *= 0.85; if (Math.abs(velY) < 0.0004) velY = 0; if (Math.abs(velX) < 0.0004) velX = 0; }
      /* Seret memutar KAMERA (orbit), bukan grup — rotasi grup per-frame rusak karena
         animasi idle menimpa rotasi dasar tiap frame sehingga hanya delta yang menempel. */
      // Hover: raycast tiap frame ke mesh utama; yang disorot membesar pelan + berdenyut saat diketuk.
      raycaster.setFromCamera(pointerNDC, camera);
      const all = heroMeshes();
      const hits = raycaster.intersectObjects(all.map((h) => h.m), false);
      const now = hits.length ? all.find((h) => h.m === hits[0].object) : null;
      if (now !== hovered) hovered = now;
      all.forEach(({ m }) => {
        const target = (hovered && hovered.m === m) ? 1.35 : 1;
        const s = m.scale.x + (target - m.scale.x) * 0.12;
        m.scale.set(s, s, s);
        if (m.userData.pulse) { m.userData.pulse = Math.max(0, m.userData.pulse - 0.04); const p = 1 + m.userData.pulse * 0.12; m.scale.set(s * p, s * p, s * p); }
      });
      if (cardGlow) { cardGlow.material.opacity = 0.22 + (hovered && hovered.kind === "card7" ? 0.5 : 0); const gs = (hovered && hovered.kind === "card7") ? 1.25 : 1; cardGlow.scale.set(85 * gs, 120 * gs, 1); }
    }
    // kamera per bab (pasif; bab 2 terbang pelan ke rasi) + tilt kursor + orbit seret
    const lookPt = new THREE.Vector3(0, 0, -60);
    const orbitTarget = (v) => {
      const off = v.clone().sub(lookPt);
      const co = Math.cos(userRotY), si = Math.sin(userRotY);
      const ox = off.x * co - off.z * si, oz = off.x * si + off.z * co;
      off.x = ox; off.z = oz; off.y += userRotX * 40;
      return lookPt.clone().add(off);
    };
    const camK = dragging ? 0.15 : 0.06;
    if (chapter === 2 && consCenter) {
      camera.position.lerp(orbitTarget(new THREE.Vector3(consCenter.x * 0.42 + px * 18, consCenter.y * 0.42 - py * 12, 560)), 0.05);
    } else {
      const z = CAM_Z[chapter] != null ? CAM_Z[chapter] : 130;
      camera.position.lerp(orbitTarget(new THREE.Vector3(Math.sin(t * 0.08 + chapter) * 14 + px * 16, Math.cos(t * 0.06) * 8 - py * 10, z)), camK);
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
  });
})();
