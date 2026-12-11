// §2 The model — arms spin about the origin, then re-stack tip-to-tail; the last tip traces P(t).
import { THREE, C, VERTICAL, run, scene2D, arrow2D, fatLine, circle, dot, armAt, el, pin, show, seg, ease, fade, lerp, fmtSpeed } from "../lib/common.js";

const SEGS = [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z", color: C.a1 },
  { length: 2.6, speed: { num: -4, den: 1 }, axis: "z", color: C.a2 },
  { length: 1.3, speed: { num: 6, den: 1 }, axis: "z", color: C.a3 },
];
const D = 20;
const RATE = 0.62; // rad of t per second
const T_STACK0 = 5, T_STACK1 = 7.5, T_TRAIL = 7.5;

const { renderer, scene, cam } = scene2D(10.2);
const arrows = SEGS.map((s) => { const a = arrow2D(s.color, 7, 0.55); scene.add(a); return a; });
const rings = SEGS.map((s) => { const l = fatLine(s.color, 2, { opacity: 0.35, dashed: true, dashSize: 0.25, gapSize: 0.2 }); l.setPts(circle(s.length)); scene.add(l); return l; });
const ringC = SEGS.map(() => new THREE.Vector3());
const tip = dot(C.gold, 0.22);
tip.position.z = 1;
scene.add(tip);
const origin = dot("#ffffff", 0.14);
scene.add(origin);

// trail: one full period from the moment stacking finishes
const t0 = T_TRAIL * RATE;
const trailPts = [];
const N = 1600;
for (let i = 0; i <= N; i++) {
  const t = t0 + (2 * Math.PI * i) / N;
  const p = new THREE.Vector3();
  SEGS.forEach((s) => p.add(armAt(s, t)));
  trailPts.push(p);
}
const trail = fatLine(C.gold, 5);
trail.setPts(trailPts);
scene.add(trail);

const labels = SEGS.map((s) => el(`<span class="mono" style="color:${s.color};font-size:30px;font-weight:700">${s.length} @ ${fmtSpeed(s.speed)}</span>`, "lbl"));
const formula = el(`<div class="mono" style="font-size:${VERTICAL ? 44 : 40}px">P(t) = Σ<sub>i</sub> R(â<sub>i</sub>, s<sub>i</sub>·t) · v<sub>i</sub></div>`, "lbl card",
  VERTICAL ? { left: "50%", top: "12%" } : { left: "24%", top: "10%" });
const cap = el("", "lbl", { left: "50%", top: VERTICAL ? "88%" : "92%", fontSize: "34px", color: C.dim, fontWeight: 600 });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const t = time * RATE;
    const k = ease(seg(time, T_STACK0, T_STACK1));
    let base = new THREE.Vector3();
    const v = new THREE.Vector3();
    SEGS.forEach((s, i) => {
      armAt(s, t, v);
      const a = new THREE.Vector3().lerpVectors(new THREE.Vector3(), base, k);
      const b = a.clone().add(v);
      arrows[i].set(a, b);
      rings[i].position.copy(a);
      rings[i].material.opacity = 0.35 * (1 - 0.6 * k);
      pin(labels[i], a.clone().add(v.clone().multiplyScalar(1.12)), cam, 0, -4);
      show(labels[i], fade(time, 0.3 + i * 0.4, 1 + i * 0.4, T_STACK1 + 2, T_STACK1 + 3));
      base.add(v);
    });
    tip.position.set(base.x, base.y, 1);
    tip.visible = k > 0.98;
    trail.reveal(seg(t, t0, t0 + 2 * Math.PI));
    show(formula, fade(time, 1.5, 2.3, D - 0.4, D));
    cap.innerHTML = time < T_STACK0 ? "Each segment: an arm spinning about its own axis" : time < T_TRAIL + 0.5 ? "Order doesn't matter: stack them tip-to-tail" : "The last tip traces the curve";
    show(cap, fade(time, 0.2, 0.8, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
