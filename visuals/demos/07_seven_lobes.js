// §3 / Short 2 — 5 @ 1 + 4 @ −6 on Z. Draw it, count the lobes (7), then rotate a copy by 2π/7
// and watch it land on itself: k = |a − b| = |1 − (−6)| = 7.
import { THREE, C, VERTICAL, run, scene2D, fatLine, dot, arrow2D, armAt, el, pin, show, seg, ease, fade } from "../lib/common.js";

const SEGS = [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z" },
  { length: 4, speed: { num: -6, den: 1 }, axis: "z" },
];
const D = 21;
const DRAW0 = 0.8, DRAW1 = 8;
const z = (t) => armAt(SEGS[0], t).add(armAt(SEGS[1], t));

const { renderer, scene, cam } = scene2D(12.2);
const pts = [];
for (let i = 0; i <= 2400; i++) pts.push(z((2 * Math.PI * i) / 2400));
const trail = fatLine(C.gold, 6); trail.setPts(pts); scene.add(trail);
const ghostG = new THREE.Group();
const ghost = fatLine(C.a1, 4, { opacity: 0.9 }); ghost.setPts(pts); ghost.position.z = 1; ghostG.add(ghost); scene.add(ghostG);
const arm1 = arrow2D(C.a1, 7, 0.5), arm2 = arrow2D(C.a2, 7, 0.45);
arm1.position.z = arm2.position.z = 2;
scene.add(arm1, arm2);
const tip = dot(C.gold, 0.2); tip.position.z = 3; scene.add(tip);

const nums = [];
for (let k = 0; k < 7; k++) nums.push(el(`<div style="width:64px;height:64px;border-radius:50%;background:${C.gold};color:#111;font:800 36px Inter;display:flex;align-items:center;justify-content:center">${k + 1}</div>`, "lbl"));
const segLbl = el(`<div class="mono" style="font-size:40px"><span style="color:${C.a1}">5 @ 1</span> + <span style="color:${C.a2}">4 @ −6</span></div>`, "lbl card", VERTICAL ? { left: "50%", top: "10%" } : { left: "15%", top: "10%" });
const kLbl = el(`<div class="mono" style="font-size:44px">k = |1 − (−6)| = <b style="color:${C.gold}">7</b></div>`, "lbl card", VERTICAL ? { left: "50%", top: "17%" } : { left: "17%", top: "21%" });
const shiftLbl = el(`<div class="mono" style="font-size:${VERTICAL ? 34 : 36}px">t → t + 2π/7 &nbsp;⇒&nbsp; z → e<sup>2πi/7</sup>·z</div>`, "lbl card", VERTICAL ? { left: "50%", top: "86%" } : { left: "50%", top: "92%" });
const eqLbl = el(`<div class="mono" style="font-size:36px">z(t) = 5·e<sup>it</sup> + 4·e<sup>−6it</sup></div>`, "lbl card", VERTICAL ? { left: "50%", top: "86%" } : { left: "83%", top: "10%" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const f = ease(seg(time, DRAW0, DRAW1));
    const t = 2 * Math.PI * f;
    trail.reveal(f);
    const a = armAt(SEGS[0], t), b = a.clone().add(armAt(SEGS[1], t));
    const armsOn = time < DRAW1 + 0.6;
    arm1.visible = arm2.visible = tip.visible = armsOn;
    if (armsOn) { arm1.set(new THREE.Vector3(), a); arm2.set(a, b); tip.position.set(b.x, b.y, 3); }
    // numbering
    nums.forEach((n, k) => {
      const p = z((2 * Math.PI * k) / 7).multiplyScalar(1.13);
      pin(n, p, cam);
      const s0 = DRAW1 + 0.4 + k * 0.35;
      show(n, fade(time, s0, s0 + 0.2, 15.2, 15.8));
      n.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * ease(seg(time, s0, s0 + 0.25))})`;
    });
    show(kLbl, fade(time, DRAW1 + 3, DRAW1 + 3.6, D - 0.4, D));
    // rigid rotation by 2π/7
    const r = ease(seg(time, 15.5, 18.5));
    ghostG.rotation.z = (2 * Math.PI / 7) * r;
    ghost.visible = time > 15.3 && time < D - 0.6;
    ghost.material.opacity = 0.9 - 0.6 * seg(time, 18.5, 19.5);
    show(shiftLbl, fade(time, 15.3, 15.9, D - 0.4, D));
    show(eqLbl, VERTICAL ? fade(time, 0.5, 1.2, 15, 15.3) : fade(time, 0.5, 1.2, D - 0.4, D));
    show(segLbl, fade(time, 0.3, 1, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
