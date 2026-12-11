// §4 caps / Short 1 — the 5,000-point budget. Real generatePathPoints() output for
// 5@1 + 3@−(2d+1)/d as the reduced denominator d (= LCM) grows. N = min(⌊2π·LCM·500⌋, 5000):
// LCM 1 → 3,141 points; LCM 2 already hits the cap. The bright dots are the samples in the first
// 2π — they thin out as LCM grows. Last step: d = 600 → LCM clamped to 512, loop force-welded.
import { THREE, C, VERTICAL, run, scene2D, fatLine, generatePathPoints, pathInfo, el, show, seg, fade } from "../lib/common.js";

const DS = [1, 2, 4, 16, 64, 128, 600];
const HOLD = 2.6, D = DS.length * HOLD + 1.2;
const { renderer, scene, cam } = scene2D(VERTICAL ? 9.5 : 9.4, { grid: false, cx: VERTICAL ? 0 : -4.6, cy: VERTICAL ? -3 : 0 });

const cfgs = DS.map((d) => {
  const segs = [
    { length: 5, speed: { num: 1, den: 1 }, axis: "z" },
    { length: 3, speed: { num: -(2 * d + 1), den: d }, axis: "z" },
  ];
  const pts = generatePathPoints(segs, 500);
  const info = pathInfo(segs, 500);
  const full = fatLine("#3c4560", 1.5); full.setPts(pts); scene.add(full);
  // samples inside the first 2π
  const nFirst = Math.max(2, Math.ceil((2 * Math.PI) / info.timeStep));
  const first = pts.slice(0, nFirst + 1);
  const poly = fatLine(C.gold, 3); poly.setPts(first); poly.position.z = 1; scene.add(poly);
  const geo = new THREE.BufferGeometry().setFromPoints(first);
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: d >= 64 ? 11 : 6, sizeAttenuation: false }));
  dots.position.z = 2; scene.add(dots);
  // weld seam (last real sample → duplicated first point)
  const seam = fatLine(C.red, 5); seam.setPts([pts[pts.length - 2], pts[pts.length - 1]]); seam.position.z = 3; scene.add(seam);
  return { d, segs, pts, info, full, poly, dots, seam, nFirst };
});

const fmt = (n) => n.toLocaleString("en-US");
const hud = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "79%", fontSize: "30px", lineHeight: 1.55, width: "860px" } : { left: "22%", top: "52%", fontSize: "30px", lineHeight: 1.6, width: "640px" });
const head = el(`<div class="mono" style="font-size:36px">N = min(⌊T · 500⌋, <b style="color:${C.gold}">5000</b>)</div>`, "lbl card", VERTICAL ? { left: "50%", top: "6%" } : { left: "22%", top: "14%" });
const warn = el(`<div class="mono" style="font-size:24px;color:#ffd27a;background:#3a2a00;border:1px solid #ffb300;border-radius:8px;padding:10px 16px">⚠ generatePathPoints: capped complexity</div>`, "lbl", VERTICAL ? { left: "50%", top: "94%" } : { left: "22%", top: "88%" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const i = Math.min(DS.length - 1, Math.floor(Math.max(0, time - 0.6) / HOLD));
    cfgs.forEach((c, j) => { const on = j === i; c.full.visible = c.poly.visible = c.dots.visible = on; c.seam.visible = on && c.info.lcmD > 512; });
    const c = cfgs[i];
    const { lcmD, effectiveLCM, desiredPoints, numPoints } = c.info;
    const capped = numPoints < desiredPoints;
    hud.innerHTML = `
      speeds &nbsp;1, −${2 * c.d + 1}${c.d > 1 ? "/" + c.d : ""}<br>
      lcm(d) &nbsp;<b>${fmt(lcmD)}</b>${lcmD > 512 ? ` → <b style="color:${C.red}">512</b>` : ""}<br>
      T &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2π·${effectiveLCM}<br>
      wanted &nbsp;${fmt(desiredPoints)}<br>
      N &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b style="color:${capped ? C.gold : C.text}">${fmt(numPoints)}</b>${capped ? ` <span style="color:${C.gold}">capped</span>` : ""}<br>
      per 2π &nbsp;<b style="color:#fff">${fmt(Math.round(numPoints / effectiveLCM))}</b> points`;
    show(hud, fade(time, 0.3, 0.8, D - 0.4, D));
    show(head, fade(time, 0.2, 0.8, D - 0.4, D));
    show(warn, i >= 1 ? fade(time, 0.6 + HOLD + 0.2, 0.6 + HOLD + 0.6, D - 0.4, D) : 0);
    renderer.render(scene, cam);
  },
});
