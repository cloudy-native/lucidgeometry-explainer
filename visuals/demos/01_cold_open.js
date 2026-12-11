// 0. Cold open — a three-lobed knotted tube in the app's materials under a sunset HDRI.
// Gold → glass → diamond → ruby, hard cuts. Pure app pipeline: generatePathPoints → CatmullRom → TubeGeometry.
import { THREE, Q, run, makeRenderer, perspCam, loadHDRI, generatePathPoints, buildTube, mat, appLight, el, show, fade, seg, ease, lerp } from "../lib/common.js";

// Segments: Z 4@2 + 1.5@5 + 1.5@−1 (a (2,3) torus-knot shadow) + X 2@3 (lifts it): a trefoil
const SEGS = JSON.parse(Q.get("segs") || "null") || [
  { length: 4, speed: { num: 2, den: 1 }, axis: "z" },
  { length: 1.5, speed: { num: 5, den: 1 }, axis: "z" },
  { length: 1.5, speed: { num: -1, den: 1 }, axis: "z" },
  { length: 2, speed: { num: 3, den: 1 }, axis: "x" },
];
const HDR = Q.get("hdr") || "../hdri/nebula1_4k.hdr";
const SEQ = (Q.get("mats") || "silver").split(",");
const THICK = +(Q.get("thick") || ((Q.get("mode") || "live") === "live" ? 0.1 : 0.175));

const renderer = makeRenderer();
const scene = new THREE.Scene();
const cam = perspCam(25);
appLight(scene);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat("gold"));
const pivot = new THREE.Group();
pivot.add(mesh);
scene.add(pivot);
const mats = Object.fromEntries(SEQ.map((k) => [k, mat(k)]));
const D = +(Q.get("d") || 12);
const MODE = Q.get("mode") || "live"; // live | hero | topTilt | orbit | pullback
// "live": moves like lucidgeometry.com — LFO on every arm's length (rebuild tube every frame, as Canvas.tsx)
// plus Gentle Rotation 0.5 (mesh x/y/z spin + OrbitControls autoRotate at 0.5 ≈ 120 s per orbit).
const LIVE_SEGS = JSON.parse(Q.get("segs") || "null") || [
  { length: 6, speed: { num: 1, den: 1 }, axis: "z", lfoPeriod: 38000, lfoPhase: 4.9 },
  { length: 4, speed: { num: -4, den: 3 }, axis: "x", lfoPeriod: 31000, lfoPhase: 0.3 },
  { length: 3, speed: { num: 5, den: 3 }, axis: "y", lfoPeriod: 45000, lfoPhase: 2.6 },
];
const GROW = Q.has("grow") ? +Q.get("grow") : 0; // >0: draw the tube progressively up to this fraction
const TAG = Q.has("notag") ? "" : "lucidgeometry.com";
const tag = el(TAG, "lbl title", { left: "50%", top: "86%", fontSize: "44px", textShadow: "0 2px 20px #000" });

run({
  duration: D,
  async setup() {
    await loadHDRI(scene, HDR);
    scene.backgroundBlurriness = 0.02;
    if (MODE !== "live") buildTube(mesh, generatePathPoints(SEGS), THICK);
  },
  frame(t) {
    // fade in from black for the first second (gold), then hard cuts
    const idx = t < 2.5 ? 0 : Math.min(SEQ.length - 1, 1 + Math.floor((t - 2.5) / ((D - 2.5) / (SEQ.length - 1))));
    mesh.material = mats[SEQ[idx]];
    if (GROW > 0) {
      const f = GROW * ease(seg(t, 0.3, D - 1.6));
      const total = mesh.geometry.index.count;
      mesh.geometry.setDrawRange(0, Math.floor((total * f) / 48) * 48); // whole tubular rings (8 radial × 6 indices)
      const done = f >= 0.9999;
      renderer.toneMappingExposure = done ? 1 + 0.6 * Math.max(0, 1 - (t - (D - 1.6)) * 2) : 1;
    }
    if (!GROW) renderer.toneMappingExposure = MODE === "hero" || MODE === "live" ? ease(seg(t, 0, 1.4)) : 1;
    const base = 25 * (cam.aspect < 1 ? 1.75 : 1);
    if (MODE === "topTilt") {
      // straight-down view of the flat curve (match-cut from 2D), then tilt to reveal it is a tube
      const k = ease(seg(t, 1.5, D - 1));
      pivot.rotation.set(-1.1 * k, 0, t * 0.08);
      cam.position.set(0, 0, base * 0.95);
    } else if (MODE === "orbit") {
      pivot.rotation.set(0.45, t * 0.35, 0.1);
      cam.position.set(0, 0, base);
    } else if (MODE === "pullback") {
      pivot.rotation.set(0.5, t * 0.2, 0.15);
      cam.position.set(0, 0, base * lerp(0.75, 1.9, ease(seg(t, 0, D))));
    } else if (MODE === "live") {
      const ms = t * 1000 + (+(Q.get("t0") || 0)) * 1000;
      const segs = LIVE_SEGS.map((g) => ({ ...g, length: g.length + Math.sin((ms / g.lfoPeriod) * 2 * Math.PI + g.lfoPhase) * g.length }));
      buildTube(mesh, generatePathPoints(segs), THICK);
      const rt = 2.0 + ms * 0.0001 * 0.5; // Canvas.tsx: Date.now() * 0.0001 * gentleRotation
      mesh.rotation.set(rt * 0.25, rt * 0.5, rt * 0.1);
      const az = (2 * Math.PI / 60) * 0.5 * (ms / 1000); // OrbitControls autoRotate, speed 0.5
      cam.position.set(base * Math.sin(az), 0, base * Math.cos(az));
      cam.lookAt(0, 0, 0);
    } else {
      pivot.rotation.set(0.5 + 0.12 * Math.sin(t * 0.4), t * 0.28, 0.15);
      cam.position.z = base * (1.06 - 0.06 * ease(seg(t, 0, D)));
    }
    show(tag, fade(t, 0.8, 1.6, D - 0.6, D));
    renderer.render(scene, cam);
  },
});
