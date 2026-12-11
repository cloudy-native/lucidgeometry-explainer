// §3 / Short 2 grid — two Z arms, speeds (1, b). Opposite signs roll inside (hypotrochoid), same sign
// rolls outside (epitrochoid). Symmetry k = |1 − b|. The second length sweeps through L₁/|b|:
// below it the tips are rounded, at it they are true cusps, above it they become loops.
import { THREE, C, VERTICAL, run, scene2D, fatLine, dot, arrow2D, armAt, el, pin, show, seg, ease, fade, lerp } from "../lib/common.js";

const D = 20;
const PANELS = [
  { b: -2, name: "deltoid-like", kind: "hypotrochoid" },
  { b: -3, name: "astroid-like", kind: "hypotrochoid" },
  { b: 4, name: "epitrochoid", kind: "same sign → rolls outside" },
];
const L1 = 5;
const S = VERTICAL ? 0.5 : 0.6;
const { renderer, scene, cam } = scene2D(10, { grid: false });
const span = VERTICAL ? 2 * 10 / (1080 / 1920) : 2 * 10 * (1920 / 1080);
const centers = PANELS.map((_, j) => VERTICAL ? new THREE.Vector3(0, (1 - j) * (span / 3) - 1.6, 0) : new THREE.Vector3((j - 1) * (span / 3), -0.6, 0));

const parts = PANELS.map((p, j) => {
  const g = new THREE.Group(); g.position.copy(centers[j]); scene.add(g);
  const tr = fatLine(C.gold, 5); g.add(tr);
  const a1 = arrow2D(C.a1, 5, 0.35), a2 = arrow2D(C.a2, 5, 0.3); a1.position.z = a2.position.z = 1; g.add(a1, a2);
  const o = dot("#fff", 0.1); g.add(o);
  const lbl = el(`<div class="mono" style="font-size:32px;text-align:center"><span style="color:${C.a1}">1</span>, <span style="color:${C.a2}">${p.b}</span> → <b style="color:${C.gold}">k = ${Math.abs(1 - p.b)}</b></div>
    <div style="font-size:24px;color:${C.dim};text-align:center;margin-top:6px">${p.name} · ${p.kind}</div>`, "lbl");
  const ratio = el("", "lbl mono", { fontSize: "26px", color: C.dim });
  return { g, tr, a1, a2, lbl, ratio, p };
});
const head = el(`<div class="mono" style="font-size:40px">k = |a − b|</div>`, "lbl card", { left: "50%", top: VERTICAL ? "3%" : "9%" });
const cap = el("", "lbl", { left: "50%", top: VERTICAL ? "97%" : "93%", fontSize: "32px", fontWeight: 600, color: C.dim });

const segsFor = (b, L2) => [
  { length: L1, speed: { num: 1, den: 1 }, axis: "z" },
  { length: L2, speed: { num: b, den: 1 }, axis: "z" },
];
function trace(segs, n = 900) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    pts.push(armAt(segs[0], t).add(armAt(segs[1], t)).multiplyScalar(S));
  }
  return pts;
}

run({
  duration: D,
  async setup() {},
  frame(time) {
    const f = ease(seg(time, 0.5, 6.5));
    parts.forEach(({ g, tr, a1, a2, lbl, ratio, p }, j) => {
      const cusp = L1 / Math.abs(p.b);
      // ratio schedule: 0.45·cusp → cusp (7–10s) → 1.6·cusp (12–14s) → cusp (15.5–17.5s)
      let L2 = 0.45 * cusp;
      L2 = lerp(L2, cusp, ease(seg(time, 7, 10)));
      L2 = lerp(L2, 1.6 * cusp, ease(seg(time, 12, 14)));
      L2 = lerp(L2, cusp, ease(seg(time, 15.5, 17.5)));
      const segs = segsFor(p.b, L2);
      tr.setPts(trace(segs));
      tr.reveal(time < 7 ? f : 1);
      const t = 2 * Math.PI * (time < 7 ? f : ((time - 7) * 0.12) % 1);
      const v1 = armAt(segs[0], t).multiplyScalar(S), v2 = armAt(segs[1], t).multiplyScalar(S);
      a1.set(new THREE.Vector3(), v1); a2.set(v1, v1.clone().add(v2));
      const lp = centers[j].clone().add(new THREE.Vector3(0, VERTICAL ? 5.3 : 6.4, 0));
      pin(lbl, VERTICAL ? centers[j].clone().add(new THREE.Vector3(-0.0, 5.0, 0)) : lp, cam);
      show(lbl, fade(time, 0.3 + j * 0.25, 1 + j * 0.25, D - 0.4, D));
      ratio.innerHTML = `L₂/L₁ = ${(L2 / L1).toFixed(3)}${Math.abs(L2 - cusp) < 1e-3 ? ` <span style="color:${C.gold}">= 1/${Math.abs(p.b)} (cusps)</span>` : ""}`;
      pin(ratio, centers[j].clone().add(new THREE.Vector3(0, VERTICAL ? -5.2 : -6.2, 0)), cam);
      show(ratio, fade(time, 6.8, 7.3, D - 0.4, D));
    });
    show(head, VERTICAL ? 0 : fade(time, 0.2, 0.8, D - 0.4, D));
    cap.innerHTML = time < 7 ? "Opposite signs roll inside · same sign rolls outside"
      : time < 11.5 ? "Exact cusps need L₂ = L₁ / |b|"
      : time < 15.2 ? "Longer second arm → loops"
      : "Other ratios give the rounded “trochoid” versions";
    show(cap, fade(time, 0.6, 1.2, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
