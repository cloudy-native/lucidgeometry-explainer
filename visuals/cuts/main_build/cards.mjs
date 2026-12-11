import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const cut = JSON.parse(fs.readFileSync("cut.json", "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (let i = 0; i < cut.length; i++) {
  const s = cut[i];
  if (s.card) {
    const [a, c] = s.card;
    const isNum = /^\d+$/.test(a);
    const big = isNum ? `<div style="font:700 40px 'JetBrains Mono';color:#f5c542;margin-bottom:18px">${a.padStart(2, "0")}</div><div style="font:800 84px Inter;letter-spacing:-.02em">${esc(c)}</div>`
      : `<div style="font:800 ${s.end ? 76 : 104}px Inter;letter-spacing:-.03em">${esc(a)}</div><div style="font:600 ${s.end ? 38 : 44}px ${s.end ? "'JetBrains Mono'" : "Inter"};color:#c3cad8;margin-top:18px">${esc(c)}</div>`;
    await p.setViewportSize({ width: 1920, height: 1080 });
    await p.setContent(`<html><body style="margin:0;width:1920px;height:1080px;background:#0a0c11;color:#e8ebf2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${big}
      ${isNum ? `<div style="width:120px;height:4px;background:#f5c542;margin-top:34px;border-radius:2px"></div>` : ""}</body></html>`);
    await p.screenshot({ path: `png/card${i}.png` });
  }
  (s.caps || []).forEach(() => {});
  for (let k = 0; k < (s.caps || []).length; k++) {
    await p.setViewportSize({ width: 1920, height: 139 });
    await p.setContent(`<html><body style="margin:0;width:1920px;height:139px;background:transparent;display:flex;align-items:center;justify-content:center;font:600 40px Inter;color:#e8ebf2;text-align:center;padding:0 140px;box-sizing:border-box">${esc(s.caps[k][1])}</body></html>`);
    await p.screenshot({ path: `png/cap${i}_${k}.png`, omitBackground: true });
  }
}
await b.close();
