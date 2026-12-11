// §5 — group segments by axis and the 3D curve is the sum of three planar curves in orthogonal planes:
// Z-arms live in XY (back wall), X-arms in YZ (left wall), Y-arms in ZX (floor). In the middle the
// three component vectors are added tip-to-tail and the gold tip traces P(t).
import { THREE, C, VERTICAL, run, makeRenderer, fatLine, arrow3D, armAt, el, pin, show, seg, ease, fade } from "../lib/common.js";

const SEGS = [
  { length: 4, speed: { num: 1, den: 1 }, axis: "z" },
  { length: 1.6, speed: { num: -3, den: 1 }, axis: "z" },
  { length: 2.6, speed: { num: 2, den: 1 }, axis: "x" },
  { length: 2.2, speed: { num: -3, den: 1 }, axis: "y" },
];
const D = 22, T0 = 2, T1 = 18;
const WALL = 9; // walls at −WALL
const renderer = makeRenderer();
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
const cam = new THREE.PerspectiveCamera(30, renderer.domElement.width / renderer.domElement.height, 0.1, 500);
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(5, 8, 10); scene.add(dl);

const group = (ax) => SEGS.filter((s) => s.axis === ax);
const comp = (ax, t) => { const p = new THREE.Vector3(); group(ax).forEach((s) => p.add(armAt(s, t))); return p; };
const AXES = [
  { ax: "z", col: C.z, plane: "XY", wallOff: new THREE.Vector3(0, 0, -WALL), name: "Z-arms sweep XY" },
  { ax: "x", col: C.x, plane: "YZ", wallOff: new THREE.Vector3(-WALL, 0, 0), name: "X-arms sweep YZ" },
  { ax: "y", col: C.y, plane: "ZX", wallOff: new THREE.Vector3(0, -WALL, 0), name: "Y-arms sweep ZX" },
];
const N = 900;
AXES.forEach((A) => {
  // translucent wall
  const geo = new THREE.PlaneGeometry(2 * WALL, 2 * WALL);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: A.col, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  if (A.ax === "x") m.rotation.y = Math.PI / 2;
  if (A.ax === "y") m.rotation.x = Math.PI / 2;
  m.position.copy(A.wallOff);
  scene.add(m);
  const border = fatLine(A.col, 1.5, { opacity: 0.35 });
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => {
    const v = A.ax === "z" ? new THREE.Vector3(a * WALL, b * WALL, 0) : A.ax === "x" ? new THREE.Vector3(0, a * WALL, b * WALL) : new THREE.Vector3(b * WALL, 0, a * WALL);
    return v.add(A.wallOff);
  });
  border.setPts(c); scene.add(border);
  const pts = []; for (let i = 0; i <= N; i++) pts.push(comp(A.ax, (2 * Math.PI * i) / N).add(A.wallOff));
  A.curve = fatLine(A.col, 3.5); A.curve.setPts(pts); scene.add(A.curve);
  A.dot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 12), new THREE.MeshBasicMaterial({ color: A.col })); scene.add(A.dot);
  A.ghost = fatLine(A.col, 1.5, { opacity: 0.5, dashed: true, dashSize: 0.25, gapSize: 0.2 }); scene.add(A.ghost);
  A.arrow = arrow3D(A.col, 0.13); scene.add(A.arrow);
  A.lbl = el(`<span style="color:${A.col};font-weight:700;font-size:26px">${A.name}</span>`, "lbl");
});
const total = []; for (let i = 0; i <= 2400; i++) { const t = (2 * Math.PI * i) / 2400; total.push(comp("z", t).add(comp("x", t)).add(comp("y", t))); }
const trail = fatLine(C.gold, 6); trail.setPts(total); scene.add(trail);
const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), new THREE.MeshBasicMaterial({ color: C.gold })); scene.add(tip);

const formula = el(`<div class="mono" style="font-size:${VERTICAL ? 26 : 28}px;line-height:1.5">P(t) = ( <span style="color:${C.z}">Σ<sub>Z</sub> L cos st</span> + <span style="color:${C.y}">Σ<sub>Y</sub> L sin st</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:${C.z}">Σ<sub>Z</sub> L sin st</span> + <span style="color:${C.x}">Σ<sub>X</sub> L cos st</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:${C.x}">Σ<sub>X</sub> L sin st</span> + <span style="color:${C.y}">Σ<sub>Y</sub> L cos st</span> )</div>`, "lbl card", VERTICAL ? { left: "50%", top: "10%" } : { left: "79%", top: "15%" });
const segs = el(SEGS.map((s) => `<span style="color:${s.axis === "z" ? C.z : s.axis === "x" ? C.x : C.y}">${s.length}@${s.speed.num} ${s.axis.toUpperCase()}</span>`).join(" &nbsp;"), "lbl mono card", VERTICAL ? { left: "50%", top: "92%", fontSize: "28px" } : { left: "50%", top: "93%", fontSize: "28px" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const az = 0.78 + 0.25 * Math.sin(time * 0.18);
    const r = VERTICAL ? 70 : 52;
    cam.position.set(r * Math.cos(0.42) * Math.cos(az), r * Math.sin(0.42) + 4, r * Math.cos(0.42) * Math.sin(az));
    cam.position.set(cam.position.x, cam.position.y, cam.position.z);
    cam.up.set(0, 1, 0);
    cam.lookAt(-2.2, -1.5, -2.2);
    cam.filmOffset = VERTICAL ? 0 : 5.5; cam.updateProjectionMatrix();
    const f = ease(seg(time, T0, T1));
    const t = 2 * Math.PI * f;
    let base = new THREE.Vector3();
    AXES.forEach((A, i) => {
      const c = comp(A.ax, t);
      A.dot.position.copy(c).add(A.wallOff);
      A.arrow.set(base.clone(), base.clone().add(c));
      A.arrow.visible = time > T0 - 0.5;
      base.add(c);
      A.ghost.setPts([A.dot.position, base.clone()]);
      A.ghost.visible = false;
      A.curve.reveal(fade(time, 0.2 + i * 0.4, 1.2 + i * 0.4, D, D + 1));
      pin(A.lbl, A.wallOff.clone().add(A.ax === "z" ? new THREE.Vector3(0, WALL + 1, 0) : A.ax === "x" ? new THREE.Vector3(0, WALL + 1, 0) : new THREE.Vector3(WALL * 0.55, 0, WALL * 0.75)), cam);
      show(A.lbl, fade(time, 0.4 + i * 0.4, 1 + i * 0.4, D - 0.4, D));
    });
    tip.position.copy(base);
    trail.reveal(f);
    show(formula, fade(time, 1, 1.6, D - 0.4, D));
    show(segs, fade(time, 0.3, 0.9, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
