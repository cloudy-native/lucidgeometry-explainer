import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const caps = [
  ["Why does it <b>always</b> close?", ""],
  ["Every shape is a sum of spinning arms.", "Each speed is a fraction <span class=m>n/d</span>"],
  ["Reduce <span class=m>n/d</span> first.", "An arm is back home every <span class=m>2π·d</span>"],
  ["Every arm is home at once at", "<span class=m>T = 2π · lcm(d₁, d₂, …)</span>"],
  ["Even in 3D.", "X, Y, Z arms are the same rational spins: same T, same closure"],
  ["Caps: <span class=m>LCM ≤ 512</span>, <span class=m>points ≤ 5,000</span>", "Past that, the loop is welded shut"],
  ["Rational speeds →", "closure, for free."],
];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 250 } });
for (let i = 0; i < caps.length; i++) {
  const [a, c] = caps[i];
  await p.setContent(`<html><body style="margin:0;background:transparent;width:1080px;height:250px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter;color:#e8ebf2;text-align:center">
  <style>.m{font-family:'JetBrains Mono';color:#f5c542;font-weight:700} b{color:#f5c542}</style>
  <div style="font-size:54px;font-weight:800;letter-spacing:-.02em;line-height:1.15;padding:0 50px">${a}</div>
  ${c ? `<div style="font-size:36px;font-weight:600;color:#c3cad8;margin-top:14px;padding:0 60px;line-height:1.25">${c}</div>` : ""}</body></html>`);
  await p.screenshot({ path: `cap${i}.png`, omitBackground: true });
}
await p.setContent(`<html><body style="margin:0;background:transparent;width:1080px;height:250px;display:flex;align-items:center;justify-content:center;font:700 34px Inter;color:#8a93a8">lucidgeometry.com</body></html>`);
await p.screenshot({ path: `brand.png`, omitBackground: true, clip: { x: 0, y: 75, width: 1080, height: 100 } });
await b.close();
