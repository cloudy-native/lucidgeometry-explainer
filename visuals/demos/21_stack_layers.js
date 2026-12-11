// Short 3 (0:04–0:16) — the front-end stack as layer cards.
import { C, VERTICAL, run, htmlStage, el, show, seg, ease, fade } from "../lib/common.js";

htmlStage();
const D = 10;
const L = [
  { t: "Astro", s: "static pages · Markdown docs · remark-math + KaTeX at build", c: C.a4 },
  { t: "React island", s: "<GeometryApp client:only=\"react\" /> — renders in the browser", c: C.a1 },
  { t: "Three.js 0.179", s: "WebGLRenderer · TubeGeometry · MeshPhysicalMaterial · RGBELoader", c: C.a3 },
  { t: "Tailwind 4", s: "@tailwindcss/vite", c: C.a2 },
];
const cards = L.map((l, i) => el(`<div style="width:${VERTICAL ? 900 : 1300}px;box-sizing:border-box;border-left:10px solid ${l.c};border-radius:14px;background:#141925;padding:26px 34px">
  <div class="title" style="font-size:${VERTICAL ? 50 : 56}px">${l.t}</div><div class="mono" style="font-size:${VERTICAL ? 22 : 24}px;color:${C.dim};margin-top:8px;white-space:normal">${l.s.replace(/</g, "&lt;")}</div></div>`,
  "lbl", { left: "50%", top: (VERTICAL ? 30 + i * 14 : 22 + i * 19) + "%" }));
const head = el(`<div class="title" style="font-size:56px">No backend. No mesh files.</div>`, "lbl", { left: "50%", top: VERTICAL ? "14%" : "7%" });

run({
  duration: D,
  async setup() {},
  frame(t) {
    cards.forEach((c, i) => {
      const a = 1 + i * 1.1;
      show(c, fade(t, a, a + 0.35, D - 0.4, D));
      c.style.transform = `translate(-50%,-50%) translateX(${(1 - ease(seg(t, a, a + 0.6))) * 220}px)`;
    });
    show(head, fade(t, 0.2, 0.7, D - 0.4, D));
  },
});
