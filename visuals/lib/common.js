// Shared harness for the Lucid Geometry explainer demos.
// - Same library as the site: three@0.179.1 (vendored in lib/three).
// - Path + tube code is a line-for-line port of src/utils/path.ts and
//   rebuildTubeFromPoints() in src/components/Canvas.tsx.
// - Every demo is a pure function of time t (seconds): live preview loops it,
//   the recorder (record.mjs) steps it frame by frame.
import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

export { THREE };

// ---------- stage ----------
export const Q = new URLSearchParams(location.search);
export const VERTICAL = Q.get("v") === "1";
export const W = +Q.get("w") || (VERTICAL ? 1080 : 1920);
export const H = +Q.get("h") || (VERTICAL ? 1920 : 1080);
export const REC = Q.has("rec");
export const ASPECT = W / H;

export const C = {
  bg: "#0a0c11",
  grid: "#1b2030",
  axis: "#2d3550",
  text: "#e8ebf2",
  dim: "#8a93a8",
  gold: "#f5c542",
  a1: "#4cc9f0", // arm 1 cyan
  a2: "#f72585", // arm 2 magenta
  a3: "#80ed99", // arm 3 green
  a4: "#ff9f1c", // arm 4 orange
  red: "#ff4d4d",
  x: "#ff5a5f",
  y: "#5ad16b",
  z: "#4d8dff",
};

const style = document.createElement("style");
style.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=JetBrains+Mono:wght@400;700&display=swap');
html,body{margin:0;height:100%;background:#000;overflow:hidden}
#stage{position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:${C.bg};
  transform-origin:0 0;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:${C.text}}
#stage canvas{position:absolute;left:0;top:0}
#ov{position:absolute;inset:0;pointer-events:none}
.lbl{position:absolute;white-space:nowrap;transform:translate(-50%,-50%);will-change:transform}
.mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.card{background:rgba(10,12,17,.72);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:18px 26px}
.title{font-weight:800;letter-spacing:-.02em}
.chip{display:inline-block;padding:4px 12px;border-radius:999px;font-weight:600}
`;
document.head.appendChild(style);

export const stage = document.createElement("div");
stage.id = "stage";
document.body.appendChild(stage);
export const ov = document.createElement("div");
ov.id = "ov";

function fitStage() {
  if (REC) return;
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(${(innerWidth - W * s) / 2}px,${(innerHeight - H * s) / 2}px) scale(${s})`;
}
addEventListener("resize", fitStage);
fitStage();

// ---------- renderer ----------
export function makeRenderer({ shadows = false } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(W, H);
  r.toneMapping = THREE.ACESFilmicToneMapping; // as Canvas.tsx
  r.toneMappingExposure = 1;
  r.outputColorSpace = THREE.SRGBColorSpace;
  if (shadows) {
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  stage.appendChild(r.domElement);
  stage.appendChild(ov);
  return r;
}

// Orthographic camera framing a world-space half-height `half` (2D diagrams)
export function orthoCam(half = 10, cx = 0, cy = 0) {
  const cam = new THREE.OrthographicCamera(-half * ASPECT, half * ASPECT, half, -half, -100, 100);
  cam.position.set(cx, cy, 10);
  cam.lookAt(cx, cy, 0);
  return cam;
}

// Perspective camera, 30° FOV like the app; distance scaled for portrait
export function perspCam(dist = 50) {
  const cam = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 2000);
  cam.position.set(0, 0, dist * (ASPECT < 1 ? 1.75 : 1));
  return cam;
}
export const portraitBoost = ASPECT < 1 ? 1.75 : 1;

export function loadHDRI(scene, file, { background = true } = {}) {
  return new Promise((res, rej) =>
    new RGBELoader().load(
      file,
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping; // as Canvas.tsx
        scene.environment = tex;
        if (background) scene.background = tex;
        res(tex);
      },
      undefined,
      rej,
    ),
  );
}

// ---------- port of src/utils/path.ts ----------
export const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
export const lcm = (a, b) => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b));
export const MAX_LCM = 512;
export const MAX_POINTS = 5000;

export function pathInfo(segments, pathResolution = 500) {
  const dens = segments.map((s) => (s.speed.num === 0 ? 1 : s.speed.den / gcd(Math.abs(s.speed.num), s.speed.den)));
  const lcmD = dens.reduce((a, d) => lcm(a, d), 1);
  const effectiveLCM = Math.min(lcmD, MAX_LCM);
  const totalTime = 2 * Math.PI * effectiveLCM;
  const desiredPoints = Math.max(2, Math.floor(totalTime * pathResolution));
  const numPoints = Math.min(desiredPoints, MAX_POINTS);
  return { dens, lcmD, effectiveLCM, totalTime, desiredPoints, numPoints, timeStep: totalTime / numPoints };
}

const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
export function baseArm(seg) {
  return seg.axis === "x"
    ? new THREE.Vector3(0, seg.length, 0)
    : seg.axis === "y"
      ? new THREE.Vector3(0, 0, seg.length)
      : new THREE.Vector3(seg.length, 0, 0);
}
const _q = new THREE.Quaternion();
// One arm vector at time t (exactly as the hot loop computes it)
export function armAt(seg, t, out = new THREE.Vector3()) {
  out.copy(baseArm(seg));
  _q.setFromAxisAngle(AX[seg.axis], t * (seg.speed.num / seg.speed.den));
  return out.applyQuaternion(_q);
}
export function pointAt(segments, t, out = new THREE.Vector3()) {
  out.set(0, 0, 0);
  const v = new THREE.Vector3();
  for (const s of segments) out.add(armAt(s, t, v));
  return out;
}

export function generatePathPoints(segments, pathResolution = 500) {
  if (segments.length === 0) return [];
  const { totalTime, timeStep } = pathInfo(segments, pathResolution);
  const pts = [];
  for (let t = 0; t < totalTime; t += timeStep) pts.push(pointAt(segments, t));
  if (pts.length) pts.push(pts[0].clone()); // explicit loop close, as path.ts
  return pts;
}

// Dense sampling for smooth 2D trails (not the app's sampling)
export function samplePath(segments, T, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(pointAt(segments, (T * i) / n));
  return pts;
}

// ---------- port of rebuildTubeFromPoints (Canvas.tsx) ----------
export const TARGET_PATH_SIZE = 10;
export function buildTube(mesh, points, thickness = 0.1, { center = true } = {}) {
  const bb = new THREE.Box3().setFromPoints(points);
  const size = bb.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = maxDim > 0 ? TARGET_PATH_SIZE / maxDim : 1;
  const old = mesh.geometry;
  mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 2, thickness / scale, 8, true);
  old && old.dispose();
  mesh.scale.setScalar(scale);
  if (center) {
    const c = bb.getCenter(new THREE.Vector3());
    mesh.geometry.translate(-c.x, -c.y, -c.z); // demo-only: centre on origin instead of moving OrbitControls target
  }
  return { scale, bb };
}

// ---------- materials (copied from Canvas.tsx materialSections) ----------
const col = (h) => new THREE.Color(h);
export const MATERIALS = {
  flat: { name: "Flat", props: { color: col(0xcccccc), metalness: 0, roughness: 0.8 } },
  gold: { name: "Gold", props: { color: col(0xffd700), metalness: 1, roughness: 0.01 } },
  silver: { name: "Silver", props: { color: col(0xc0c0c0), metalness: 1, roughness: 0.05 } },
  mirror: { name: "Mirror", props: { color: col(0xffffff), metalness: 1, roughness: 0 } },
  copper: { name: "Copper", props: { color: col(0xb87333), metalness: 1, roughness: 0.1 } },
  glass: { name: "Glass", props: { metalness: 0, roughness: 0, transmission: 1, ior: 1.5, thickness: 0.5, transparent: true } },
  jade: { name: "Jade", props: { color: col(0x00a86b), metalness: 0.1, roughness: 0.2, transmission: 0.9, thickness: 1, transparent: true } },
  diamond: { name: "Diamond", props: { metalness: 0, roughness: 0.01, transmission: 1, ior: 2.418, thickness: 0.1, transparent: true } },
  ruby: { name: "Ruby", props: { color: col(0x9b111e), metalness: 0, roughness: 0.1, transmission: 1, ior: 1.77, thickness: 1.2, transparent: true } },
  sapphire: { name: "Sapphire", props: { color: col(0x0f52ba), metalness: 0, roughness: 0.1, transmission: 1, ior: 1.77, thickness: 1.2, transparent: true } },
  ferrari: { name: "Ferrari", props: { color: col(0xe70000), metalness: 0.8, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 } },
  lava: { name: "Lava", props: { color: col(0x1c0000), emissive: col(0xff4500), emissiveIntensity: 1.5, roughness: 0.8 } },
  neon_blue: { name: "Neon Blue", props: { color: col(0x0000ff), emissive: col(0x0000ff), emissiveIntensity: 2 } },
};
export const mat = (key) => new THREE.MeshPhysicalMaterial(MATERIALS[key].props);

// The app's lighting rig: one shadow-casting directional light + HDRI
export function appLight(scene) {
  const l = new THREE.DirectionalLight(0xffffff, 1);
  l.position.set(5, 10, 7.5);
  scene.add(l);
  return l;
}

// ---------- fat lines ----------
export function fatLine(color, width = 4, { opacity = 1, dashed = false, dashSize = 0.3, gapSize = 0.2 } = {}) {
  const m = new LineMaterial({ color, linewidth: width, transparent: opacity < 1, opacity, dashed, dashSize, gapSize, worldUnits: false });
  m.resolution.set(W, H);
  const g = new LineGeometry();
  const line = new Line2(g, m);
  line.setPts = (pts) => {
    const arr = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => { arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; });
    line.geometry.dispose();
    line.geometry = new LineGeometry();
    line.geometry.setPositions(arr);
    if (dashed) line.computeLineDistances();
    line._n = pts.length - 1;
    return line;
  };
  // reveal fraction f∈[0,1] of a polyline already set with setPts
  line.reveal = (f) => { line.geometry.instanceCount = Math.max(0, Math.round(line._n * Math.min(1, Math.max(0, f)))); line.visible = f > 0; };
  line.frustumCulled = false;
  return line;
}

// Arrow made of a fat line shaft + a cone-ish triangle head (2D, XY plane)
export function arrow2D(color, width = 6, head = 0.45) {
  const g = new THREE.Group();
  const shaft = fatLine(color, width);
  const headM = new THREE.Mesh(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-1, 0.45, 0), new THREE.Vector3(-1, -0.45, 0)]),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
  );
  g.add(shaft, headM);
  g.set = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    const hl = Math.min(head, len * 0.5);
    const tip = b.clone();
    const base = len > 1e-6 ? b.clone().addScaledVector(d, -hl / len) : b.clone();
    shaft.setPts([a, base]);
    headM.position.copy(tip);
    headM.scale.setScalar(hl);
    headM.rotation.set(0, 0, Math.atan2(d.y, d.x));
    g.visible = true;
  };
  g.shaft = shaft;
  g.headM = headM;
  return g;
}

// Arrow in 3D: cylinder shaft + cone head, pointing a→b
export function arrow3D(color, radius = 0.08) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.1, emissive: color, emissiveIntensity: 0.25 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 16), m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.6, 1, 20), m);
  g.add(shaft, head);
  const up = new THREE.Vector3(0, 1, 0);
  g.set = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    const hl = Math.min(radius * 7, len * 0.4);
    const q = new THREE.Quaternion().setFromUnitVectors(up, len > 1e-9 ? d.clone().normalize() : up);
    shaft.quaternion.copy(q);
    head.quaternion.copy(q);
    shaft.scale.set(1, Math.max(1e-4, len - hl), 1);
    shaft.position.copy(a).addScaledVector(d, (len - hl) / 2 / (len || 1));
    head.scale.set(1, hl, 1);
    head.position.copy(a).addScaledVector(d, (len - hl / 2) / (len || 1));
  };
  return g;
}

export function circle(r, n = 256, cx = 0, cy = 0) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push(new THREE.Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), 0));
  }
  return pts;
}

export function dot(color, r = 0.18) {
  return new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color }));
}

// ---------- overlay ----------
export function el(html, cls = "", css = {}) {
  const e = document.createElement("div");
  e.className = cls;
  e.innerHTML = html;
  Object.assign(e.style, css);
  ov.appendChild(e);
  return e;
}
// pin an overlay element to a world position
const _v = new THREE.Vector3();
export function pin(e, p, cam, dx = 0, dy = 0) {
  cam.updateMatrixWorld();
  _v.copy(p).project(cam);
  const x = (_v.x * 0.5 + 0.5) * W + dx;
  const y = (-_v.y * 0.5 + 0.5) * H + dy;
  e.style.left = x + "px";
  e.style.top = y + "px";
}
export function show(e, o) {
  e.style.opacity = Math.max(0, Math.min(1, o));
}

// ---------- timing ----------
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const lerp = (a, b, x) => a + (b - a) * x;
export const fade = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d)); // in a→b, out c→d

// Seeded RNG (mulberry32) so "random" montages are reproducible
export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const fmtSpeed = (s) => (s.den === 1 ? `${s.num}` : `${s.num}/${s.den}`);

// ---------- run loop ----------
// demo = { duration, setup: async () => void, frame: (t) => void }
export async function run(demo) {
  await demo.setup();
  await document.fonts.ready;
  window.__duration = demo.duration;
  window.__frame = (t) => demo.frame(t);
  window.__ready = true;
  if (!REC) {
    const t0 = performance.now();
    const loop = () => {
      demo.frame(((performance.now() - t0) / 1000) % demo.duration);
      requestAnimationFrame(loop);
    };
    loop();
  }
}

// ---------- 2D scene helper ----------
// r = world radius that must be visible in the short dimension
export function scene2D(r = 10, { cx = 0, cy = 0, grid = true } = {}) {
  const renderer = makeRenderer();
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  const half = ASPECT < 1 ? r / ASPECT : r;
  const cam = orthoCam(half, cx, cy);
  if (grid) {
    const g = new THREE.Group();
    const lines = [];
    const ext = half * Math.max(ASPECT, 1) * 1.2;
    for (let i = -Math.ceil(ext); i <= Math.ceil(ext); i++) {
      const l = fatLine(i === 0 ? C.axis : C.grid, i === 0 ? 2 : 1);
      l.setPts([new THREE.Vector3(i, -ext, -1), new THREE.Vector3(i, ext, -1)]);
      const m = fatLine(i === 0 ? C.axis : C.grid, i === 0 ? 2 : 1);
      m.setPts([new THREE.Vector3(-ext, i, -1), new THREE.Vector3(ext, i, -1)]);
      g.add(l, m);
    }
    g.position.set(cx - Math.round(cx), cy - Math.round(cy), 0);
    g.position.set(0, 0, 0);
    scene.add(g);
    scene.userData.grid = g;
  }
  return { renderer, scene, cam, half };
}
export const fitR = (r) => (ASPECT < 1 ? r / ASPECT : r);

// HTML-only scenes (diagrams, typography): no WebGL
export function htmlStage() { stage.appendChild(ov); return ov; }
