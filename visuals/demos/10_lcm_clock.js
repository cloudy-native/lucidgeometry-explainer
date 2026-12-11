// §4 / Short 1 — three arms at 1/3, 1/7, 1/2. Each comes home every 2π·d. The only moment they are
// all home together is T = 2π·lcm(3,7,2) = 2π·42 = 84π (14, 6 and 21 laps).
import { THREE, C, VERTICAL, W, H, run, scene2D, fatLine, dot, arrow2D, circle, el, show, seg, fade } from "../lib/common.js";

const D = 18, P0 = 1.5, P1 = 15;
const ARMS = [
  { n: 1, d: 3, color: C.a1 },
  { n: 1, d: 7, color: C.a2 },
  { n: 1, d: 2, color: C.a3 },
];
const LCM = 42, TEND = 2 * Math.PI * LCM;
const { renderer, scene, cam, half } = scene2D(10, { grid: false });
const R = VERTICAL ? 2.7 : 3.3;
const xs = VERTICAL ? [-6.6, 0, 6.6] : [-11, 0, 11];
const yDial = VERTICAL ? 8 : 1.6;

const dials = ARMS.map((a, i) => {
  const g = new THREE.Group(); g.position.set(xs[i], yDial, 0); scene.add(g);
  const ring = fatLine(C.axis, 3); ring.setPts(circle(R)); g.add(ring);
  const home = dot(C.gold, 0.22); home.position.set(R, 0, 0.5); g.add(home);
  const arm = arrow2D(a.color, 7, 0.5); arm.position.z = 1; g.add(arm);
  g.add(dot("#fff", 0.12));
  const lbl = el(`<div class="mono" style="font-size:40px;color:${a.color};font-weight:700;text-align:center">${a.n}/${a.d}</div>`, "lbl");
  const laps = el("", "lbl mono", { fontSize: "30px" });
  return { g, arm, home, lbl, laps, a };
});

// timeline (HTML): three rows of ticks at multiples of 2π·d
const TL = { x0: VERTICAL ? 90 : 220, x1: VERTICAL ? W - 90 : W - 220, y0: VERTICAL ? H * 0.58 : H * 0.71, row: VERTICAL ? 70 : 56 };
const tl = el("", "", { position: "absolute", left: 0, top: 0, width: W + "px", height: H + "px" });
const xOf = (t) => TL.x0 + (TL.x1 - TL.x0) * (t / TEND);
let html = "";
ARMS.forEach((a, i) => {
  const y = TL.y0 + i * TL.row;
  html += `<div style="position:absolute;left:${TL.x0}px;top:${y}px;width:${TL.x1 - TL.x0}px;height:2px;background:${C.grid}"></div>`;
  html += `<div class="mono" style="position:absolute;left:${TL.x0 - 70}px;top:${y - 18}px;font-size:26px;color:${a.color}">${a.n}/${a.d}</div>`;
  for (let k = 1; k * 2 * Math.PI * a.d <= TEND + 1e-9; k++) {
    html += `<div class="tk" data-t="${k * 2 * Math.PI * a.d}" style="position:absolute;left:${xOf(k * 2 * Math.PI * a.d) - 3}px;top:${y - 16}px;width:6px;height:34px;border-radius:3px;background:${a.color};opacity:.18"></div>`;
  }
});
html += `<div id="ph" style="position:absolute;top:${TL.y0 - 40}px;width:3px;height:${TL.row * 2 + 80}px;background:#fff"></div>`;
html += `<div id="end" style="position:absolute;left:${xOf(TEND) - 22}px;top:${TL.y0 - 34}px;width:44px;height:${TL.row * 2 + 68}px;border:3px solid ${C.gold};border-radius:12px;opacity:0"></div>`;
html += `<div class="mono" style="position:absolute;left:${TL.x0}px;top:${TL.y0 + TL.row * 3 - 10}px;font-size:24px;color:${C.dim}">0</div>`;
html += `<div class="mono" style="position:absolute;left:${xOf(TEND) - 30}px;top:${TL.y0 + TL.row * 3 - 10}px;font-size:24px;color:${C.gold}">84π</div>`;
tl.innerHTML = html;
const ticks = [...tl.querySelectorAll(".tk")], ph = tl.querySelector("#ph"), endBox = tl.querySelector("#end");
const head = el(`<div class="mono" style="font-size:${VERTICAL ? 38 : 44}px">T = 2π · lcm(<span style="color:${C.a1}">3</span>, <span style="color:${C.a2}">7</span>, <span style="color:${C.a3}">2</span>) = 2π · <b style="color:${C.gold}">42</b></div>`, "lbl card", { left: "50%", top: VERTICAL ? "8%" : "8%" });
const clock = el("", "lbl mono", { left: "50%", top: VERTICAL ? "88%" : "93%", fontSize: "36px" });

run({
  duration: D,
  async setup() {},
  frame(time) {
    const t = TEND * seg(time, P0, P1);
    dials.forEach(({ g, arm, home, lbl, laps, a }, i) => {
      const ang = (a.n / a.d) * t;
      arm.set(new THREE.Vector3(), new THREE.Vector3(R * Math.cos(ang), R * Math.sin(ang), 0));
      const l = Math.floor(ang / (2 * Math.PI) + 1e-9);
      const p = g.position.clone();
      const toPx = (v) => { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * W, (-q.y * 0.5 + 0.5) * H]; };
      const [lx, ly] = toPx(p.clone().add(new THREE.Vector3(0, R + 1.1, 0)));
      lbl.style.left = lx + "px"; lbl.style.top = ly + "px";
      const [qx, qy] = toPx(p.clone().add(new THREE.Vector3(0, -R - 1.0, 0)));
      laps.style.left = qx + "px"; laps.style.top = qy + "px";
      laps.innerHTML = `laps <b style="color:${a.color}">${l}</b>`;
      const nearHome = Math.abs(ang / (2 * Math.PI) - Math.round(ang / (2 * Math.PI))) < 0.02 && t > 0;
      home.scale.setScalar(nearHome ? 1.6 : 1);
    });
    ticks.forEach((tk) => (tk.style.opacity = +tk.dataset.t <= t + 1e-6 ? 1 : 0.18));
    ph.style.left = xOf(t) - 1.5 + "px";
    const done = t >= TEND - 1e-6;
    endBox.style.opacity = done ? 1 : 0;
    clock.innerHTML = `t = ${(t / Math.PI).toFixed(1)}π${done ? ` &nbsp;<span style="color:${C.gold}">all home → closed</span>` : ""}`;
    show(head, fade(time, 0.2, 0.8, D - 0.4, D));
    show(tl, fade(time, 0.4, 1, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
