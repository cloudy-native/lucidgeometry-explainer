// §2 consequences — (A) segment order doesn't matter: [A,B,C] and [C,A,B] stacked tip-to-tail
// trace the identical curve. (B) A negative length is the same arm with phase π. For two arms
// (5 @ 1, 4 @ −6) that equals a rigid rotation of the whole curve by π/7 (half a lobe).
import { THREE, C, VERTICAL, run, scene2D, fatLine, dot, arrow2D, armAt, el, show, seg, ease, fade } from "../lib/common.js";

const D = 22, SPLIT = 10.5;
const S = 0.78; // scale shapes so two fit side by side
const OFF = VERTICAL ? new THREE.Vector3(0, 8.6, 0) : new THREE.Vector3(8.9, 0, 0);
const { renderer, scene, cam } = scene2D(VERTICAL ? 17.4 : 9.6, { grid: false });

const A = { length: 5, speed: { num: 1, den: 1 }, axis: "z", color: C.a1 };
const B = { length: 2.6, speed: { num: -4, den: 1 }, axis: "z", color: C.a2 };
const Cc = { length: 1.3, speed: { num: 6, den: 1 }, axis: "z", color: C.a3 };
const ORDERS = [[A, B, Cc], [Cc, A, B]];

function trace(segs, n = 1800, T = 2 * Math.PI) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = (T * i) / n, p = new THREE.Vector3();
    segs.forEach((s) => p.add(armAt(s, t)));
    pts.push(p.multiplyScalar(S));
  }
  return pts;
}

// ---- part A
const partA = new THREE.Group(); scene.add(partA);
const panelsA = ORDERS.map((order, j) => {
  const g = new THREE.Group();
  g.position.copy(OFF).multiplyScalar(j ? 1 : -1);
  const tr = fatLine(C.gold, 5); tr.setPts(trace(order)); g.add(tr);
  const arrows = order.map((s) => { const a = arrow2D(s.color, 6, 0.42); a.position.z = 1; g.add(a); return a; });
  const o = dot("#fff", 0.12); g.add(o);
  partA.add(g);
  return { g, tr, arrows, order };
});
const ordLbls = ORDERS.map((o, j) => el(o.map((s) => `<span style="color:${s.color}">${s.length}@${s.speed.num}</span>`).join(" + "), "lbl mono card",
  { fontSize: "30px", left: VERTICAL ? "50%" : j ? "73%" : "27%", top: VERTICAL ? (j ? "53%" : "6%") : "8%" }));
const capA = el("Addition commutes: same curve, different elbows", "lbl", { left: "50%", top: VERTICAL ? "96%" : "93%", fontSize: "34px", fontWeight: 600, color: C.dim });

// ---- part B
const P1 = { length: 5, speed: { num: 1, den: 1 }, axis: "z" };
const P2 = { length: 4, speed: { num: -6, den: 1 }, axis: "z" };
const P2n = { ...P2, length: -4 };
const partB = new THREE.Group(); scene.add(partB);
const gl = new THREE.Group(); gl.position.copy(OFF).multiplyScalar(-1); partB.add(gl);
const gr = new THREE.Group(); gr.position.copy(OFF); partB.add(gr);
const trL = fatLine(C.gold, 5); trL.setPts(trace([P1, P2])); gl.add(trL);
const trR = fatLine(C.a1, 5); trR.setPts(trace([P1, P2n])); gr.add(trR);
const ghostG = new THREE.Group(); gr.add(ghostG);
const ghost = fatLine(C.gold, 4, { opacity: 0.85 }); ghost.setPts(trace([P1, P2])); ghost.position.z = 1; ghostG.add(ghost);
const bl = [
  el(`<span style="color:${C.gold}">5 @ 1 + 4 @ −6</span>`, "lbl mono card", { fontSize: "32px", left: VERTICAL ? "50%" : "27%", top: VERTICAL ? "6%" : "8%" }),
  el(`<span style="color:${C.a1}">5 @ 1 + <b>−4</b> @ −6</span>`, "lbl mono card", { fontSize: "32px", left: VERTICAL ? "50%" : "73%", top: VERTICAL ? "53%" : "8%" }),
];
const capB = el("Negative length = phase π. With two arms: the same shape, rotated π/7", "lbl", { left: "50%", top: VERTICAL ? "96%" : "93%", fontSize: VERTICAL ? "28px" : "34px", fontWeight: 600, color: C.dim });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const inA = time < SPLIT;
    partA.visible = inA; partB.visible = !inA;
    if (inA) {
      const f = ease(seg(time, 0.6, 8.5));
      const t = 2 * Math.PI * f;
      panelsA.forEach(({ tr, arrows, order }) => {
        tr.reveal(f);
        const base = new THREE.Vector3();
        order.forEach((s, i) => {
          const v = armAt(s, t).multiplyScalar(S);
          arrows[i].set(base.clone(), base.clone().add(v));
          base.add(v);
        });
      });
    } else {
      const u = time - SPLIT;
      const f = ease(seg(u, 0.3, 4.5));
      trL.reveal(f); trR.reveal(f);
      const r = ease(seg(u, 6, 8.8));
      ghost.visible = u > 5.6;
      ghostG.rotation.z = (Math.PI / 7) * r;
      ghost.material.opacity = 0.85 * (1 - 0.5 * seg(u, 9, 10.5));
    }
    ordLbls.forEach((e) => show(e, inA ? fade(time, 0.3, 1, SPLIT - 0.6, SPLIT) : 0));
    show(capA, inA ? fade(time, 1, 1.6, SPLIT - 0.6, SPLIT) : 0);
    bl.forEach((e) => show(e, inA ? 0 : fade(time, SPLIT + 0.2, SPLIT + 0.8, D - 0.4, D)));
    show(capB, inA ? 0 : fade(time, SPLIT + 5.6, SPLIT + 6.2, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
