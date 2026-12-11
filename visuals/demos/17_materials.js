// §7 / Short 3 — the material picker. Real props from Canvas.tsx materialSections; HDRI is both
// background and light (scene.background = scene.environment = texture), ACES filmic.
// Note: the app has Jade, not Emerald.
import { THREE, C, VERTICAL, Q, run, makeRenderer, perspCam, loadHDRI, generatePathPoints, buildTube, mat, MATERIALS, appLight, el, show, fade } from "../lib/common.js";

const SEQ = (Q.get("mats") || "gold,silver,mirror,copper,ruby,sapphire,jade,lava").split(",");
const EACH = +(Q.get("each") || 1.8);
const D = SEQ.length * EACH;
const SEGS = [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z" },
  { length: 3, speed: { num: -4, den: 1 }, axis: "z" },
  { length: 2, speed: { num: 2, den: 1 }, axis: "x" },
];
const renderer = makeRenderer();
const scene = new THREE.Scene();
const cam = perspCam(25);
appLight(scene);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat("gold"));
const pivot = new THREE.Group(); pivot.add(mesh); scene.add(pivot);
const mats = SEQ.map((k) => mat(k));
const card = el("", "lbl card", VERTICAL ? { left: "50%", top: "85%", textAlign: "center" } : { left: "50%", top: "88%", textAlign: "center" });
const describe = (k) => {
  const p = MATERIALS[k].props, bits = [];
  if (p.transmission) bits.push(`transmission ${p.transmission}`);
  if (p.ior) bits.push(`IOR ${p.ior}`);
  if (p.metalness) bits.push(`metalness ${p.metalness}`);
  bits.push(`roughness ${p.roughness ?? 1}`);
  if (p.emissive) bits.push(`emissive ×${p.emissiveIntensity}`);
  return bits.join(" · ");
};

run({
  duration: D,
  async setup() { await loadHDRI(scene, Q.get("hdr") || "../hdri/bambanani_sunset_4k.hdr"); buildTube(mesh, generatePathPoints(SEGS), 0.32); },
  frame(time) {
    const i = Math.min(SEQ.length - 1, Math.floor(time / EACH));
    mesh.material = mats[i];
    pivot.rotation.set(0.6, time * 0.3, 0.1);
    card.innerHTML = `<div class="title" style="font-size:44px">${MATERIALS[SEQ[i]].name}</div><div class="mono" style="font-size:24px;color:${C.dim};margin-top:6px">${describe(SEQ[i])}</div>`;
    show(card, fade(time, 0.1, 0.4, D - 0.3, D));
    renderer.render(scene, cam);
  },
});
