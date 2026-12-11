// §7 / Short 3 — from points to a surface, using Canvas.tsx's exact steps:
// 5,000 points → closed CatmullRomCurve3 → TubeGeometry(curve, 2N, thickness/scale, 8, true) → MeshPhysicalMaterial + HDRI.
import { THREE, C, VERTICAL, run, makeRenderer, perspCam, loadHDRI, generatePathPoints, mat, appLight, fatLine, el, show, seg, ease, fade, lerp } from "../lib/common.js";

const SEGS = [
  { length: 4, speed: { num: 2, den: 1 }, axis: "z" },
  { length: 1.5, speed: { num: 5, den: 1 }, axis: "z" },
  { length: 1.5, speed: { num: -1, den: 1 }, axis: "z" },
  { length: 2, speed: { num: 3, den: 1 }, axis: "x" },
];
const D = 20, THICK = 0.3;
const STAGES = [
  { t: 0, code: "generatePathPoints(segments, 500)", note: "5,000 points (the cap)" },
  { t: 4, code: "new THREE.CatmullRomCurve3(points)", note: "closed spline through the samples" },
  { t: 8, code: "new THREE.TubeGeometry(curve, points.length * 2, thickness / scale, 8, true)", note: "10,000 tubular × 8 radial segments" },
  { t: 13, code: "new THREE.MeshPhysicalMaterial(gold) + RGBELoader HDRI", note: "metalness 1 · roughness 0.01 · ACES filmic" },
];

const renderer = makeRenderer();
const scene = new THREE.Scene();
const BG = new THREE.Color(C.bg);
scene.background = BG;
const cam = perspCam(24);
appLight(scene);
const root = new THREE.Group(); scene.add(root);
let hdr;

const pts = generatePathPoints(SEGS, 500);
const bb = new THREE.Box3().setFromPoints(pts);
const size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
const scale = 10 / Math.max(size.x, size.y, size.z); // TARGET_PATH_SIZE = 10
const inner = new THREE.Group(); inner.scale.setScalar(scale); inner.position.copy(ctr).multiplyScalar(-scale); root.add(inner);

const dots = new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: "#ffffff", size: 3, sizeAttenuation: false }));
inner.add(dots);
const curve = new THREE.CatmullRomCurve3(pts);
const FOCUS = 700;
const spline = fatLine(C.a1, 3); spline.setPts(curve.getPoints(6000)); inner.add(spline);
const tubeGeo = new THREE.TubeGeometry(curve, pts.length * 2, THICK / scale, 8, true);
const wire = new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ color: C.gold, wireframe: true, transparent: true, opacity: 0.55 }));
inner.add(wire);
const solid = new THREE.Mesh(tubeGeo, mat("gold")); inner.add(solid);

const code = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "9%", fontSize: "24px", maxWidth: "980px", whiteSpace: "normal", textAlign: "center" } : { left: "50%", top: "8%", fontSize: "28px" });
const note = el("", "lbl card", { left: "50%", top: VERTICAL ? "91%" : "92%", fontSize: "32px", fontWeight: 600, color: C.dim });
const steps = el("", "lbl", VERTICAL ? { left: "50%", top: "16%" } : { left: "8%", top: "50%" });

run({
  duration: D,
  async setup() { hdr = await loadHDRI(scene, "../hdri/bambanani_sunset_4k.hdr", { background: false }); scene.background = BG; },
  frame(time) {
    const si = STAGES.findLastIndex((s) => time >= s.t);
    const S = STAGES[si];
    dots.visible = time < 9;
    dots.material.size = 3 + 3 * seg(time, 1.4, 2.6);
    spline.visible = time >= 4 && time < 9.5;
    spline.reveal(ease(seg(time, 4, 6.5)));
    wire.visible = time >= 8 && time < 14.5;
    wire.material.opacity = 0.55 * seg(time, 8, 8.8) * (1 - seg(time, 13.5, 14.5));
    solid.visible = time >= 13;
    solid.material.transparent = true; solid.material.opacity = seg(time, 13, 14.2);
    scene.background = time > 14.5 ? hdr : BG;
    scene.backgroundIntensity = seg(time, 14.5, 16);
    // camera: wide, with two push-ins onto one spot of the curve (dots, then wireframe)
    root.rotation.set(0.5, time * 0.12, 0.1);
    root.updateMatrixWorld(true);
    const target = inner.localToWorld(pts[FOCUS].clone());
    const pDots = ease(seg(time, 1.2, 2.8)) * (1 - ease(seg(time, 3.2, 4.4)));
    const pWire = ease(seg(time, 8.6, 10.6)) * (1 - ease(seg(time, 12.2, 13.8)));
    const wide = 24 * (VERTICAL ? 1.75 : 1);
    const dist = pDots > 0 ? lerp(wide, 0.7, pDots) : lerp(wide, 1.0, pWire);
    const k = Math.max(pDots, pWire);
    const look = new THREE.Vector3().lerpVectors(new THREE.Vector3(), target, k);
    cam.position.set(look.x, look.y, look.z + dist);
    cam.lookAt(look);
    code.textContent = S.code; note.textContent = S.note;
    show(code, fade(time - S.t, 0, 0.4, 99, 100) * fade(time, 0, 0.3, D - 0.4, D));
    show(note, fade(time - S.t, 0.1, 0.5, 99, 100) * fade(time, 0, 0.3, D - 0.4, D));
    steps.innerHTML = ["points", "spline", "tube", "shade"].map((s, i) => `<div style="font-size:26px;font-weight:700;margin:${VERTICAL ? "0 10px" : "10px 0"};display:${VERTICAL ? "inline-block" : "block"};color:${i === si ? C.gold : i < si ? C.text : "#3a4157"}">${i + 1}. ${s}</div>`).join("");
    renderer.render(scene, cam);
  },
});
