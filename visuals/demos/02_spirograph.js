// §1 The idea — a 36-tooth gear rolling inside a 96-tooth ring, pen in a hole. Then the gears
// dissolve and the same curve is shown as two spinning arms: 5 @ 1 and 2.2 @ −5/3 (Z axis).
import { THREE, C, VERTICAL, run, scene2D, fatLine, circle, dot, arrow2D, el, show, seg, ease, fade } from "../lib/common.js";

const R = 8, r = 3, d = 2.2; // ring 96 teeth, gear 36 teeth → r/R = 36/96 = 3/8
const TEETH_R = 96, TEETH_r = 36;
const ratio = (R - r) / r; // 5/3
const D = 22, DRAW = 15;
const THETA_END = 6 * Math.PI; // closes after 3 trips round the ring

const { renderer, scene, cam } = scene2D(9.6, { grid: false });

function teeth(radius, n, inward) {
  const segs = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    segs.push(c.clone().multiplyScalar(radius), c.clone().multiplyScalar(radius + (inward ? -0.28 : 0.28)));
  }
  const g = new THREE.BufferGeometry().setFromPoints(segs);
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#6b7591", transparent: true }));
}
const ring = new THREE.Group();
const ringLine = fatLine("#6b7591", 4); ringLine.setPts(circle(R + 0.02));
const ringOuter = fatLine("#3a4157", 3); ringOuter.setPts(circle(R + 0.9));
ring.add(ringLine, ringOuter, teeth(R, TEETH_R, false));
scene.add(ring);

const gear = new THREE.Group();
const gearFill = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 96), new THREE.MeshBasicMaterial({ color: "#1a2336", transparent: true, opacity: 0.85 }));
const gearLine = fatLine("#8fa3c7", 3); gearLine.setPts(circle(r));
gear.add(gearFill, gearLine, teeth(r - 0.28, TEETH_r, false));
// holes along a radius
for (let k = 0; k < 6; k++) { const h = dot("#0a0c11", 0.11); h.position.set(0.45 + k * 0.42, 0, 0.1); gear.add(h); }
scene.add(gear);
const pen = dot(C.gold, 0.16); pen.position.z = 2; scene.add(pen);

const N = 3000;
const pts = [];
const P = (th) => new THREE.Vector3((R - r) * Math.cos(th) + d * Math.cos(-ratio * th), (R - r) * Math.sin(th) + d * Math.sin(-ratio * th), 0);
for (let i = 0; i <= N; i++) pts.push(P((THETA_END * i) / N));
const trail = fatLine(C.gold, 4);
trail.setPts(pts);
trail.position.z = 1;
scene.add(trail);

const arm1 = arrow2D(C.a1, 7, 0.5), arm2 = arrow2D(C.a2, 7, 0.4);
arm1.position.z = arm2.position.z = 3;
scene.add(arm1, arm2);

const teethLbl = el(`<div style="font-size:34px;font-weight:600">Ring <b class="mono" style="color:#cfd8ea">96</b> teeth · Gear <b class="mono" style="color:#cfd8ea">36</b> teeth</div>`, "lbl", { left: "50%", top: VERTICAL ? "12%" : "7%" });
const armLbl = el(`<div class="mono" style="font-size:36px"><span style="color:${C.a1}">5 @ 1</span> &nbsp;+&nbsp; <span style="color:${C.a2}">2.2 @ −5/3</span> &nbsp;<span style="color:${C.dim}">(axis Z)</span></div>`, "lbl card", { left: "50%", top: VERTICAL ? "86%" : "92%" });
const capLbl = el(`<div style="font-size:30px;color:${C.dim}">Gears become rotating vectors</div>`, "lbl", { left: "50%", top: VERTICAL ? "12%" : "7%" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const th = THETA_END * ease(seg(time, 0.6, DRAW)) ;
    const c = new THREE.Vector3((R - r) * Math.cos(th), (R - r) * Math.sin(th), 0);
    gear.position.copy(c);
    gear.rotation.z = -ratio * th;
    const p = P(th);
    pen.position.set(p.x, p.y, 2);
    trail.reveal(th / THETA_END);
    const gone = ease(seg(time, DRAW + 0.5, DRAW + 2));
    ring.visible = gear.visible = gone < 1;
    ring.traverse((o) => o.material && (o.material.opacity = 1 - gone, o.material.transparent = true));
    gear.traverse((o) => o.material && (o.material.opacity = (o === gearFill ? 0.85 : 1) * (1 - gone), o.material.transparent = true));
    // arms appear and keep spinning along the finished curve
    const showArms = time > DRAW + 1;
    arm1.visible = arm2.visible = showArms;
    pen.visible = !showArms || true;
    if (showArms) {
      const th2 = (time - DRAW - 1) * 0.9;
      const a = new THREE.Vector3((R - r) * Math.cos(th2), (R - r) * Math.sin(th2), 0);
      const b = P(th2);
      arm1.set(new THREE.Vector3(), a);
      arm2.set(a, b);
      pen.position.set(b.x, b.y, 4);
    }
    show(teethLbl, fade(time, 0.3, 1, DRAW, DRAW + 1));
    show(capLbl, fade(time, DRAW + 1.2, DRAW + 2, D - 0.4, D));
    show(armLbl, fade(time, DRAW + 1.5, DRAW + 2.3, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
