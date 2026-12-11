// §8 — the LFO. L(t) = L₀·(1 + sin(2π·t/period + φ)) ∈ [0, 2L₀]. Every frame regenerates the points,
// refits the spline and rebuilds the tube (exactly what Canvas.tsx's animate() does).
// Real periods are 30–50 s; this clip is a 10× time-lapse so the breathing is visible.
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { THREE, C, VERTICAL, run, makeRenderer, perspCam, loadHDRI, generatePathPoints, buildTube, mat, appLight, el, show, fade } from "../lib/common.js";

const SPEEDUP = 10, D = 20;
const BASE = [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z", lfoPeriod: 41000, lfoPhase: 0.4, col: C.z },
  { length: 3, speed: { num: -3, den: 1 }, axis: "x", lfoPeriod: 33000, lfoPhase: 2.1, col: C.x },
  { length: 2, speed: { num: 4, den: 1 }, axis: "y", lfoPeriod: 47000, lfoPhase: 4.0, col: C.y },
];
const renderer = makeRenderer();
const scene = new THREE.Scene();
const cam = perspCam(26);
appLight(scene);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat("gold"));
const pivot = new THREE.Group(); pivot.add(mesh); scene.add(pivot);
const hud = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "84%", fontSize: "26px" } : { left: "84%", top: "50%", fontSize: "26px" });
const formula = el(`<div class="mono" style="font-size:32px">L(t) = L₀ · (1 + sin(2π·t/period + φ))</div>`, "lbl card", { left: "50%", top: VERTICAL ? "8%" : "8%" });
const tag = el(`<span class="chip mono" style="background:#222a;border:1px solid #fff3;font-size:22px">${SPEEDUP}× time-lapse · rebuild every frame</span>`, "lbl", { left: "50%", top: VERTICAL ? "13%" : "15%" });

run({
  duration: D,
  async setup() {
    await loadHDRI(scene, "../hdri/bambanani_sunset_4k.hdr", { background: false }); // light as before
    const bg = await new RGBELoader().loadAsync("../hdri/deep_dark_space_4k.hdr"); // darker backdrop
    bg.mapping = THREE.EquirectangularReflectionMapping; scene.background = bg;
  },
  frame(time) {
    const ms = time * 1000 * SPEEDUP;
    const segs = BASE.map((s) => ({ ...s, length: s.length + Math.sin((ms / s.lfoPeriod) * 2 * Math.PI + s.lfoPhase) * s.length }));
    const pts = generatePathPoints(segs);
    buildTube(mesh, pts, 0.14);
    // Gentle Rotation 0.5 at real-time speed (only the LFO is time-lapsed): mesh spin + orbit
    const rms = time * 1000, rt = 2.0 + rms * 0.0001 * 0.5;
    mesh.rotation.set(rt * 0.25, rt * 0.5, rt * 0.1);
    const base = 26 * (cam.aspect < 1 ? 1.75 : 1), az = (2 * Math.PI / 60) * 0.5 * (rms / 1000);
    cam.position.set(base * Math.sin(az), 0, base * Math.cos(az)); cam.lookAt(0, 0, 0);
    hud.innerHTML = segs.map((s, i) => {
      const f = s.length / (2 * BASE[i].length);
      return `<div style="margin:8px 0"><span style="color:${s.col}">${s.axis.toUpperCase()} ${BASE[i].length}@${s.speed.num}</span>
        <div style="width:300px;height:12px;background:#ffffff1a;border-radius:6px;margin-top:6px"><div style="width:${(f * 100).toFixed(1)}%;height:100%;background:${s.col};border-radius:6px"></div></div>
        <span style="color:${C.dim};font-size:20px">L = ${s.length.toFixed(2)} · period ${(BASE[i].lfoPeriod / 1000)}s</span></div>`;
    }).join("");
    show(hud, fade(time, 0.2, 0.6, D - 0.4, D));
    show(formula, fade(time, 0.2, 0.6, D - 0.4, D));
    show(tag, fade(time, 0.5, 0.9, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
