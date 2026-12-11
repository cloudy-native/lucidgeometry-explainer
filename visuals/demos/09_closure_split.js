// §4 — same clock, two curves. Left: 5@1 + 3@−1/3 → LCM 3, closes at T = 6π.
// Right: add 1.5@2/7 → LCM 21, closes at T = 42π. Trails share one t, so the right one takes 7× longer.
import { THREE, C, VERTICAL, run, scene2D, fatLine, dot, armAt, pathInfo, el, pin, show, seg, ease, fade } from "../lib/common.js";

const D = 18, T0 = 0.8, T1 = 15.5;
const LEFT = [
  { length: 5, speed: { num: 1, den: 1 }, axis: "z" },
  { length: 3, speed: { num: -1, den: 3 }, axis: "z" },
];
const RIGHT = [...LEFT, { length: 1.5, speed: { num: 2, den: 7 }, axis: "z" }];
const S = 0.74;
const OFF = VERTICAL ? new THREE.Vector3(0, 9, 0) : new THREE.Vector3(9.2, -0.6, 0);
const { renderer, scene, cam } = scene2D(VERTICAL ? 10.5 : 10, { grid: false });

const panels = [LEFT, RIGHT].map((segs, j) => {
  const info = pathInfo(segs);
  const T = info.totalTime;
  const n = Math.round(400 * T / (2 * Math.PI));
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = (T * i) / n, p = new THREE.Vector3(); segs.forEach((s) => p.add(armAt(s, t))); pts.push(p.multiplyScalar(S)); }
  const g = new THREE.Group(); g.position.copy(OFF).multiplyScalar(j ? 1 : -1); scene.add(g);
  const tr = fatLine(j ? C.a1 : C.gold, 3); tr.setPts(pts); g.add(tr);
  const head = dot("#fff", 0.17); head.position.z = 1; g.add(head);
  const start = dot(C.red, 0.22); start.position.copy(pts[0]); start.position.z = 0.5; g.add(start);
  const segTxt = segs.map((s, i) => `<span style="color:${[C.a1, C.a2, C.a3][i]}">${s.length}@${s.speed.den === 1 ? s.speed.num : s.speed.num + "/" + s.speed.den}</span>`).join(" + ");
  const top = el(`<div class="mono" style="font-size:30px">${segTxt}</div><div class="mono" style="font-size:28px;color:${C.dim};margin-top:8px;text-align:center">lcm(d) = <b style="color:${C.text}">${info.lcmD}</b> → T = 2π·${info.lcmD} = <b style="color:${C.text}">${2 * info.lcmD}π</b></div>`,
    "lbl card", VERTICAL ? { left: "50%", top: j ? "53%" : "3.5%" } : { left: j ? "74%" : "26%", top: "8%" });
  const clk = el("", "lbl mono", { fontSize: "34px" });
  return { segs, T, tr, head, g, top, clk, j };
});
const cap = el("Bigger LCM → longer period. Co-prime denominators multiply fast.", "lbl", { left: "50%", top: VERTICAL ? "97%" : "94%", fontSize: "32px", color: C.dim, fontWeight: 600 });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const Tmax = panels[1].T;
    const t = Tmax * seg(time, T0, T1); // linear: one shared clock
    panels.forEach(({ segs, T, tr, head, g, top, clk, j }) => {
      const tt = Math.min(t, T);
      tr.reveal(tt / T);
      const p = new THREE.Vector3(); segs.forEach((s) => p.add(armAt(s, tt))); p.multiplyScalar(S);
      head.position.set(p.x, p.y, 1);
      const done = t >= T - 1e-9;
      clk.innerHTML = `t = ${(tt / Math.PI).toFixed(1)}π ${done ? `<span style="color:${C.y}">✓ closed</span>` : ""}`;
      pin(clk, g.position.clone().add(new THREE.Vector3(0, VERTICAL ? -7.0 : -7.7, 0)), cam);
      show(clk, fade(time, 0.6, 1, D - 0.4, D));
      show(top, fade(time, 0.2, 0.8, D - 0.4, D));
      head.scale.setScalar(done ? 1.4 : 1);
    });
    show(cap, VERTICAL ? fade(time, 3, 3.6, D - 0.4, D) : 0);
    renderer.render(scene, cam);
  },
});
