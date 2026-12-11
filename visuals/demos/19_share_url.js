// §9 / Short 3 — "The URL is the database". The real handleShare(): JSON.stringify({segments, hdri,
// material, thickness}) → btoa → ?config=. Load path: atob → JSON.parse → shape check → React state.
import { C, VERTICAL, run, htmlStage, el, show, seg, ease, fade } from "../lib/common.js";

htmlStage();
const state = {
  segments: [
    { id: "0", length: 5, speed: { num: 1, den: 1 }, axis: "z", lfoPeriod: 41000, lfoPhase: 0.4, originalLength: 5 },
    { id: "1", length: 3, speed: { num: -4, den: 1 }, axis: "z", lfoPeriod: 33000, lfoPhase: 2.1, originalLength: 3 },
    { id: "2", length: 2, speed: { num: 2, den: 1 }, axis: "x", lfoPeriod: 47000, lfoPhase: 4, originalLength: 2 },
  ],
  hdri: "hdri/bambanani_sunset_4k.hdr",
  material: "gold",
  thickness: 0.1,
};
const json = JSON.stringify(state);
const b64 = btoa(json);
const D = 16;
const FS = VERTICAL ? 22 : 24;
const box = (title, id, color) => `<div style="margin-bottom:26px"><div style="font:700 26px Inter;color:${color};margin-bottom:10px">${title}</div>
  <div id="${id}" class="mono card" style="font-size:${FS}px;line-height:1.45;white-space:pre-wrap;word-break:break-all;width:${VERTICAL ? 940 : 1600}px"></div></div>`;
const wrap = el(box("JSON.stringify({ segments, hdri, material, thickness })", "j", C.a1) + box("btoa(json)", "b", C.a2) + box("URL", "u", C.gold), "", { position: "absolute", left: VERTICAL ? "70px" : "160px", top: VERTICAL ? "200px" : "150px" });
const J = wrap.querySelector("#j"), B = wrap.querySelector("#b"), U = wrap.querySelector("#u");
const toast = el(`<div style="background:#14321f;border:1px solid #2ecc71;border-radius:12px;padding:14px 22px;font-size:26px"><b>Link copied</b><br><span style="color:${C.dim};font-size:20px">Link copied to clipboard successfully</span></div>`, "lbl", { left: VERTICAL ? "50%" : "86%", top: VERTICAL ? "88%" : "88%" });
const tag = el(`<div class="title" style="font-size:52px">The URL is the database.</div>`, "lbl", { left: "50%", top: VERTICAL ? "6%" : "7%" });
const back = el(`<div class="mono" style="font-size:26px;color:${C.dim}">on load: atob → JSON.parse → check segments/hdri/material → setState</div>`, "lbl", { left: "50%", top: VERTICAL ? "94%" : "95%" });

run({
  duration: D,
  async setup() {},
  frame(t) {
    const nj = Math.floor(json.length * ease(seg(t, 0.6, 3.5)));
    J.textContent = json.slice(0, nj);
    const nb = Math.floor(b64.length * ease(seg(t, 4, 7.5)));
    B.textContent = b64.slice(0, nb);
    const show3 = seg(t, 8, 8.6);
    U.innerHTML = show3 > 0 ? `https://lucidgeometry.com/<span style="background:${C.gold};color:#111;border-radius:6px;padding:0 6px">?config=</span>${b64.slice(0, VERTICAL ? 180 : 260)}…` : "";
    show(U, show3);
    show(wrap, fade(t, 0, 0.4, D - 0.4, D));
    show(toast, fade(t, 9.2, 9.6, 12.5, 13));
    show(tag, fade(t, 10.5, 11.1, D - 0.4, D));
    show(back, fade(t, 12, 12.6, D - 0.4, D));
  },
});
