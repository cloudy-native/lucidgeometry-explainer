// §5 Going 3D / Short 2 ending — the planar 7-lobe rose (5@1 + 4@−6, Z) as the app's gold tube.
// An X-axis arm (2.5 @ 2) grows from 0 and the curve lifts out of the XY plane; camera leaves top-down.
// Geometry is rebuilt every frame with the app's own pipeline (5,000 points → CatmullRom → Tube).
import { THREE, C, VERTICAL, run, makeRenderer, loadHDRI, generatePathPoints, mat, appLight, el, show, seg, ease, fade, lerp } from "../lib/common.js";

const D = 16;
const renderer = makeRenderer();
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
const cam = new THREE.PerspectiveCamera(30, renderer.domElement.width / renderer.domElement.height, 0.1, 500);
appLight(scene);
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat("gold"));
scene.add(mesh);
// faint reference grid in the XY plane (the "paper")
const grid = new THREE.GridHelper(16, 16, "#3a4466", "#1d2335");
grid.rotation.x = Math.PI / 2;
grid.material.transparent = true;
scene.add(grid);

const segsAt = (L) => [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z" },
  { length: 4, speed: { num: -6, den: 1 }, axis: "z" },
  { length: L, speed: { num: 2, den: 1 }, axis: "x" },
];
// fixed scale (from the final shape) so the lift reads as motion, not as re-normalisation
let SCALE = 1;
const lbl = el("", "lbl card mono", { left: "50%", top: VERTICAL ? "10%" : "9%", fontSize: "36px" });
const cap = el("", "lbl", { left: "50%", top: VERTICAL ? "90%" : "92%", fontSize: "34px", fontWeight: 600, color: C.dim });

run({
  duration: D,
  async setup() {
    await loadHDRI(scene, "../hdri/bambanani_sunset_4k.hdr", { background: false });
    const p = generatePathPoints(segsAt(2.5));
    const bb = new THREE.Box3().setFromPoints(p);
    const s = bb.getSize(new THREE.Vector3());
    SCALE = 10 / Math.max(s.x, s.y, s.z);
  },
  frame(time) {
    const L = 2.5 * ease(seg(time, 3, 9));
    const pts = generatePathPoints(segsAt(L));
    const old = mesh.geometry;
    mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.16 / SCALE, 8, true);
    old.dispose();
    mesh.scale.setScalar(SCALE);
    grid.scale.setScalar(SCALE * 1.1);
    // camera: top-down → 3/4 orbit
    const k = ease(seg(time, 2.5, 10));
    const el_ = lerp(Math.PI / 2 - 0.02, 0.62, k); // elevation
    const az = -Math.PI / 2 + lerp(0, 1.1, k) + 0.12 * Math.max(0, time - 10);
    const r = (VERTICAL ? 44 : 27);
    cam.position.set(r * Math.cos(el_) * Math.cos(az), r * Math.cos(el_) * Math.sin(az), r * Math.sin(el_));
    cam.up.set(0, 0, 1);
    cam.lookAt(0, 0, 0);
    grid.material.opacity = 0.6 - 0.3 * k;
    lbl.innerHTML = `<span style="color:${C.z}">5@1 Z</span> + <span style="color:${C.z}">4@−6 Z</span>${time > 2.8 ? ` + <b style="color:${C.x}">${L.toFixed(2)}@2 X</b>` : ""}`;
    show(lbl, fade(time, 0.2, 0.8, D - 0.4, D));
    cap.innerHTML = time < 3 ? "All arms on Z: flat Spirograph" : "Add an X-axis arm: the curve leaves the plane";
    show(cap, fade(time, 0.4, 1, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
