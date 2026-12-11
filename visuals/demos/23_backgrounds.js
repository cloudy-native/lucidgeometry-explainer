// §7 — Environment picker: the HDRI is background + lighting. Two from each theme (space, sunset, indoor),
// silver tube moving exactly like the live site (LFO rebuild every frame + Gentle Rotation 0.5).
import { THREE, C, Q, run, makeRenderer, perspCam, generatePathPoints, buildTube, mat, appLight, el, show, fade } from "../lib/common.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const BGS = [
  { theme: "Space", name: "Nebula 1 (4k)", file: "nebula1_4k.hdr" },
  { theme: "Space", name: "Deep Dark Space (4k)", file: "deep_dark_space_4k.hdr" },
  { theme: "Sunset", name: "Bambanani Sunset (4k)", file: "bambanani_sunset_4k.hdr" },
  { theme: "Sunset", name: "Cedar Bridge Sunset (4k)", file: "cedar_bridge_sunset_1_4k.hdr" },
  { theme: "Indoor", name: "Artist Workshop (4k)", file: "artist_workshop_4k.hdr" },
  { theme: "Indoor", name: "Cayley Interior (4k)", file: "cayley_interior_4k.hdr" },
];
const EACH = +(Q.get("each") || 2.5);
const D = BGS.length * EACH;
const MAT = Q.get("mat") || "silver";
const SEGS = [
  { length: 6, speed: { num: 1, den: 1 }, axis: "z", lfoPeriod: 38000, lfoPhase: 4.9 },
  { length: 4, speed: { num: -4, den: 3 }, axis: "x", lfoPeriod: 31000, lfoPhase: 0.3 },
  { length: 3, speed: { num: 5, den: 3 }, axis: "y", lfoPeriod: 45000, lfoPhase: 2.6 },
];
const renderer = makeRenderer();
const scene = new THREE.Scene();
const cam = perspCam(25);
appLight(scene);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat(MAT));
scene.add(mesh);
const texs = [];
const card = el("", "lbl card", { left: "50%", top: cam.aspect < 1 ? "88%" : "88%", textAlign: "center" });

run({
  duration: D,
  async setup() {
    const L = new RGBELoader();
    for (const b of BGS) { const t = await L.loadAsync("../hdri/" + b.file); t.mapping = THREE.EquirectangularReflectionMapping; texs.push(t); }
  },
  frame(t) {
    const i = Math.min(BGS.length - 1, Math.floor(t / EACH));
    scene.background = scene.environment = texs[i];
    const ms = t * 1000 + 6000;
    const segs = SEGS.map((g) => ({ ...g, length: g.length + Math.sin((ms / g.lfoPeriod) * 2 * Math.PI + g.lfoPhase) * g.length }));
    buildTube(mesh, generatePathPoints(segs), 0.1);
    const rt = 2.0 + ms * 0.0001 * 0.5;
    mesh.rotation.set(rt * 0.25, rt * 0.5, rt * 0.1);
    const base = 25 * (cam.aspect < 1 ? 1.75 : 1), az = (2 * Math.PI / 60) * 0.5 * (ms / 1000);
    cam.position.set(base * Math.sin(az), 0, base * Math.cos(az)); cam.lookAt(0, 0, 0);
    const b = BGS[i];
    card.innerHTML = `<div class="mono" style="font-size:24px;color:${C.dim};letter-spacing:2px">${b.theme.toUpperCase()}</div><div class="title" style="font-size:42px;margin-top:4px">${b.name}</div>`;
    show(card, fade(t, 0.1, 0.4, D - 0.3, D));
    renderer.render(scene, cam);
  },
});
