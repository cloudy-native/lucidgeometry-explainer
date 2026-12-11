// §5 / §11 — "Randomize" montage. A seeded port of generateRandomSegments() (GeometryApp.tsx defaults:
// 3 segments, length 1–10, num −7..7 (≠0), den 1–7, every axis used once, no duplicate reduced ratios).
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { THREE, C, VERTICAL, Q, run, makeRenderer, perspCam, loadHDRI, generatePathPoints, pathInfo, buildTube, mat, appLight, el, show, seg, ease, fade, rng, gcd, fmtSpeed } from "../lib/common.js";

const SEED = +(Q.get("seed") || 7);
const COUNT = +(Q.get("n") || 6);
const EACH = +(Q.get("each") || 2.4);
const MATS = (Q.get("mats") || "silver,gold,ruby,mirror,sapphire,copper").split(",");
const HDRS = (Q.get("hdrs") || "nebula1_4k,cedar_bridge_sunset_1_4k,artist_workshop_4k,cayley_interior_4k,bambanani_sunset_4k,brown_photostudio_02_4k").split(",");
const MAXLCM = +(Q.get("maxlcm") || 2); // prefer low-complexity rolls: re-roll until lcm ≤ MAXLCM
const D = COUNT * EACH;
const R = rng(SEED);

function randomSegments() {
  const int = (lo, hi) => { for (let i = 0; i < 64; i++) { const v = Math.floor(R() * (hi - lo + 1)) + lo; if (v !== 0) return v; } return hi; };
  const axes = ["x", "y", "z"];
  for (let i = 2; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [axes[i], axes[j]] = [axes[j], axes[i]]; }
  const used = new Set();
  return axes.map((axis) => {
    let num, den;
    for (let a = 0; a < 50; a++) {
      num = int(-7, 7);
      den = int(1, 7); if (den === num) den = int(1, 7);
      const g = gcd(Math.abs(num), den), key = `${num / g}/${den / g}`;
      if (!used.has(key)) { used.add(key); break; }
    }
    return { length: int(1, 10), speed: { num, den }, axis };
  });
}
const simple = () => { for (let k = 0; k < 500; k++) { const g = randomSegments(); if (pathInfo(g).lcmD <= MAXLCM) return g; } return randomSegments(); };
const SHAPES = Array.from({ length: COUNT }, (_, i) => ({ segs: simple(), mat: MATS[i % MATS.length], hdr: HDRS[i % HDRS.length] }));
const texs = {};

const renderer = makeRenderer();
const scene = new THREE.Scene();
const cam = perspCam(30);
appLight(scene);
const meshes = SHAPES.map((s) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat(s.mat)); m.visible = false; scene.add(m); return m; });
const pivot = new THREE.Group(); meshes.forEach((m) => pivot.add(m)); scene.add(pivot);
const btn = el(`<div style="display:flex;gap:12px;align-items:center;font-weight:700;font-size:30px;background:${C.gold};color:#111;border-radius:12px;padding:14px 26px">⚄ Randomize</div>`, "lbl", { left: VERTICAL ? "50%" : "10%", top: VERTICAL ? "90%" : "90%" });
const table = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "9%", fontSize: "28px", lineHeight: 1.5 } : { left: "86%", top: "16%", fontSize: "26px", lineHeight: 1.5 });
const flash = el("", "", { position: "absolute", inset: 0, background: "#fff" });

run({
  duration: D,
  async setup() {
    const L = new RGBELoader();
    for (const h of new Set(HDRS)) { const t = await L.loadAsync(`../hdri/${h}.hdr`); t.mapping = THREE.EquirectangularReflectionMapping; texs[h] = t; }
    SHAPES.forEach((s, i) => buildTube(meshes[i], generatePathPoints(s.segs), 0.12));
  },
  frame(time) {
    const i = Math.min(COUNT - 1, Math.floor(time / EACH));
    meshes.forEach((m, j) => (m.visible = j === i));
    const u = time - i * EACH;
    pivot.rotation.set(0.35 + 0.1 * Math.sin(time * 0.5), time * 0.35, 0);
    const s = SHAPES[i];
    scene.background = scene.environment = texs[s.hdr];
    const info = pathInfo(s.segs);
    table.innerHTML = s.segs.map((g) => `<span style="color:${g.axis === "z" ? C.z : g.axis === "x" ? C.x : C.y}">${String(g.length).padStart(2, " ")} @ ${fmtSpeed(g.speed).padEnd(5, " ")} ${g.axis.toUpperCase()}</span>`).join("<br>") +
      `<br><span style="color:${C.dim}">lcm ${info.lcmD} · ${s.mat} · ${s.hdr.replace(/_4k$/, "").replace(/_/g, " ")}</span>`;
    show(table, fade(time, 0.2, 0.6, D - 0.3, D));
    show(flash, 0.35 * (1 - seg(u, 0, 0.18)) * (i > 0 ? 1 : 0));
    btn.style.transform = `translate(-50%,-50%) scale(${u < 0.15 && i > 0 ? 0.92 : 1})`;
    show(btn, fade(time, 0.2, 0.6, D - 0.3, D));
    renderer.render(scene, cam);
  },
});
