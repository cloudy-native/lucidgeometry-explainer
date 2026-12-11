// §10 / Short 3 — shipping it. Built from the repo: Astro static build → dist/ → deploy.sh
// (reads BucketName + DistributionId from stack outputs) → aws s3 sync --delete → S3 website bucket
// → CloudFront (ACM cert, redirect-to-HTTPS) → Route 53 A-alias records (apex + www). CDK provisions; it doesn't upload.
import { C, VERTICAL, W, H, run, htmlStage, el, show, seg, ease, fade } from "../lib/common.js";

htmlStage();
const D = 18;
const NODES = [
  { id: "astro", t: "Astro build", s: "static HTML · React island · KaTeX at build", c: C.a1 },
  { id: "dist", t: "dist/", s: "~55 HDRIs, mostly 4K — too big for BucketDeployment", c: C.dim },
  { id: "deploy", t: "deploy.sh", s: "aws s3 sync --delete · cloudfront create-invalidation /*", c: C.a3 },
  { id: "s3", t: "S3 website bucket", s: "public read · index.html / error.html", c: C.a4 },
  { id: "cf", t: "CloudFront", s: "ACM cert · redirect to HTTPS · CachingOptimized", c: C.a2 },
  { id: "r53", t: "Route 53", s: "A-alias: apex + www", c: C.gold },
];
const pos = (i) => VERTICAL ? { x: W / 2, y: 260 + i * 240 } : { x: 190 + (i % 3) * 620 + 190, y: i < 3 ? 330 : 690 };
// horizontal: two rows of three (snake: row 2 runs right→left)
const P = NODES.map((n, i) => VERTICAL ? pos(i) : { x: i < 3 ? 380 + i * 580 : 380 + (5 - i) * 580, y: i < 3 ? 330 : 700 });
const BW = VERTICAL ? 820 : 500;
const nodes = NODES.map((n, i) => el(`<div style="width:${BW}px;box-sizing:border-box;border:2px solid ${n.c};border-radius:16px;background:#121621;padding:20px 24px">
  <div class="title" style="font-size:38px;color:${n.c}">${n.t}</div><div class="mono" style="font-size:20px;color:${C.dim};margin-top:8px;white-space:normal">${n.s}</div></div>`, "lbl", { left: P[i].x + "px", top: P[i].y + "px" }));
const svgNS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(svgNS, "svg");
svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.position = "absolute"; svg.style.left = 0; svg.style.top = 0;
svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#cfd6e6"/></marker></defs>`;
document.getElementById("ov").prepend(svg);
const edges = [];
for (let i = 0; i < NODES.length - 1; i++) {
  const a = P[i], b = P[i + 1];
  let d;
  if (VERTICAL) d = `M${a.x},${a.y + 70} L${b.x},${b.y - 70}`;
  else if (i === 2) d = `M${a.x},${a.y + 80} L${b.x},${b.y - 80}`;
  else d = `M${a.x + (i < 2 ? BW / 2 : -BW / 2)},${a.y} L${b.x + (i < 2 ? -BW / 2 : BW / 2)},${b.y}`;
  const p = document.createElementNS(svgNS, "path");
  p.setAttribute("d", d); p.setAttribute("stroke", "#cfd6e6"); p.setAttribute("stroke-width", "4"); p.setAttribute("fill", "none"); p.setAttribute("marker-end", "url(#ah)");
  svg.appendChild(p);
  const L = p.getTotalLength(); p.style.strokeDasharray = L; edges.push({ p, L });
}
const cdk = el(`<div style="border:2px dashed ${C.dim};border-radius:16px;padding:14px 22px;font-size:26px;color:${C.text}"><b>CDK stack</b> <span class="mono" style="color:${C.dim};font-size:20px">provisions S3 · CloudFront · ACM · Route 53 — outputs BucketName, DistributionId</span></div>`, "lbl", { left: "50%", top: VERTICAL ? "93%" : "90%", whiteSpace: VERTICAL ? "normal" : "nowrap", width: VERTICAL ? "900px" : "auto" });
const head = el(`<div class="title" style="font-size:48px">Shipping it</div>`, "lbl", { left: "50%", top: VERTICAL ? "4%" : "9%" });

run({
  duration: D,
  async setup() {},
  frame(t) {
    nodes.forEach((n, i) => {
      const a = 0.8 + i * 1.8;
      show(n, fade(t, a, a + 0.4, D - 0.4, D));
      n.style.transform = `translate(-50%,-50%) translateY(${(1 - ease(seg(t, a, a + 0.5))) * 30}px)`;
    });
    edges.forEach(({ p, L }, i) => { const a = 0.8 + i * 1.8 + 0.9; p.style.strokeDashoffset = L * (1 - ease(seg(t, a, a + 0.7))); p.style.opacity = fade(t, a, a + 0.05, D - 0.4, D); });
    show(cdk, fade(t, 12.5, 13.1, D - 0.4, D));
    show(head, fade(t, 0.2, 0.7, D - 0.4, D));
  },
});
