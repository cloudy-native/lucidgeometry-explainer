// §4 / Short 1 — reduce n/d by its GCD first: 4/6 → 2/3. An arm at 2/3 is home after 2π·3/2,
// and certainly at 2π·3 (2 whole laps). Only the reduced denominator matters.
import { THREE, C, VERTICAL, run, scene2D, fatLine, dot, arrow2D, el, show, seg, ease, fade } from "../lib/common.js";

const D = 15;
const { renderer, scene, cam } = scene2D(10, { grid: false });
const CEN = VERTICAL ? new THREE.Vector3(0, -6, 0) : new THREE.Vector3(8.5, -0.5, 0);
const R0 = 5.2;
const g = new THREE.Group(); g.position.copy(CEN); scene.add(g);
const ring = fatLine(C.axis, 3);
{ const p = []; for (let i = 0; i <= 256; i++) { const a = (i / 256) * 2 * Math.PI; p.push(new THREE.Vector3(R0 * Math.cos(a), R0 * Math.sin(a), 0)); } ring.setPts(p); }
g.add(ring);
const home = dot(C.gold, 0.3); home.position.set(R0, 0, 0.5); g.add(home);
const arm = arrow2D(C.a1, 7, 0.6); arm.position.z = 1; g.add(arm);
// spiral trail so the two laps are visible
const TH_END = 2 * Math.PI * 2; // angle = (2/3)·t, t ∈ [0, 6π]
const sp = []; for (let i = 0; i <= 1200; i++) { const a = (TH_END * i) / 1200; sp.push(new THREE.Vector3((R0 - 1.4 + 0.7 * a / (2 * Math.PI)) * Math.cos(a), (R0 - 1.4 + 0.7 * a / (2 * Math.PI)) * Math.sin(a), 0)); }
const spiral = fatLine(C.a1, 4, { opacity: 0.6 }); spiral.setPts(sp); g.add(spiral);
const o = dot("#fff", 0.15); g.add(o);

const frac = el(`<div style="display:flex;align-items:center;gap:28px;font-family:'JetBrains Mono';font-weight:700">
  <div id="f1" style="font-size:150px;line-height:1;text-align:center"><div>4</div><div style="height:8px;background:${C.text};margin:6px 0"></div><div>6</div></div>
  <div id="arr" style="font-size:44px;color:${C.dim};text-align:center">÷ gcd<br><span style="color:${C.gold};font-size:64px">2</span></div>
  <div id="f2" style="font-size:150px;line-height:1;text-align:center;color:${C.a1}"><div>2</div><div style="height:8px;background:${C.a1};margin:6px 0"></div><div>3</div></div></div>`, "lbl", VERTICAL ? { left: "50%", top: "24%" } : { left: "27%", top: "40%" });
const f1 = frac.querySelector("#f1"), arr = frac.querySelector("#arr"), f2 = frac.querySelector("#f2");
const tag = el(`<div class="title" style="font-size:44px">Reduce n/d first.</div>`, "lbl", VERTICAL ? { left: "50%", top: "8%" } : { left: "27%", top: "13%" });
const note = el(`<div style="font-size:30px;color:${C.dim};text-align:center;line-height:1.4">Home after 2π·d/|n| — which always divides 2π·d</div>`, "lbl", VERTICAL ? { left: "50%", top: "38%" } : { left: "27%", top: "70%" });
const clock = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "85%", fontSize: "40px" } : { left: "27%", top: "84%", fontSize: "40px" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    show(tag, fade(time, 0.2, 0.8, D - 0.4, D));
    show(f1, 1 - 0.65 * seg(time, 2.4, 3));
    show(arr, seg(time, 1.3, 1.9));
    show(f2, seg(time, 2.4, 3));
    show(note, fade(time, 3.4, 4, D - 0.4, D));
    // dial: t runs 0 → 6π between 4.5s and 13s
    const u = ease(seg(time, 4.5, 13));
    const t = 6 * Math.PI * u;
    const a = (2 / 3) * t;
    arm.set(new THREE.Vector3(), new THREE.Vector3(R0 * Math.cos(a), R0 * Math.sin(a), 0));
    spiral.reveal(a / TH_END);
    const laps = Math.floor(a / (2 * Math.PI) + 1e-6);
    const tpi = (t / Math.PI).toFixed(2);
    clock.innerHTML = `t = <span style="color:${C.text}">${tpi}π</span> &nbsp; laps = <b style="color:${u >= 1 ? C.gold : C.a1}">${laps}</b>${u >= 1 ? ` &nbsp;<span style="color:${C.gold}">= 2π·3 ✓</span>` : ""}`;
    show(clock, fade(time, 4.2, 4.6, D - 0.4, D));
    g.visible = time > 3.8;
    home.scale.setScalar(1 + (u >= 1 ? 0.5 * Math.max(0, Math.sin((time - 13) * 6)) : 0));
    renderer.render(scene, cam);
  },
});
