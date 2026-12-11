// Deterministic frame-by-frame recorder.
// usage: node record.mjs <demo> [--v] [--fps 30] [--out clips/name.mp4] [--from 0 --to <dur>] [--still t]
// Serves this folder over HTTP, opens demos/<demo>.html?rec, steps window.__frame(t),
// screenshots each frame and pipes JPEGs into ffmpeg (H.264, yuv420p, CRF 16).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const demo = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const vertical = args.includes("--v");
const fps = +opt("--fps", 30);
const still = opt("--still", null);
const extraQ = opt("--q", "");
const W = vertical ? 1080 : 1920, H = vertical ? 1920 : 1080;
const out = opt("--out", path.join("clips", `${demo}${vertical ? "_9x16" : ""}.mp4`));

const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".hdr": "application/octet-stream", ".css": "text/css" };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort()); // fonts are installed locally
page.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !m.text().includes("GL Driver")) console.error("[page]", m.text()); });
page.on("pageerror", (e) => console.error("[pageerror]", e.message));
await page.goto(`http://localhost:${port}/demos/${demo}.html?rec${vertical ? "&v=1" : ""}${extraQ ? "&" + extraQ : ""}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
const dur = await page.evaluate(() => window.__duration);

if (still !== null) {
  await page.evaluate((t) => window.__frame(t), +still);
  await page.screenshot({ path: out.replace(/\.mp4$/, `_t${still}.png`) });
  console.log("still", out.replace(/\.mp4$/, `_t${still}.png`));
} else {
  const from = +opt("--from", 0), to = +opt("--to", dur);
  const n = Math.round((to - from) * fps);
  fs.mkdirSync(path.dirname(path.resolve(ROOT, out)), { recursive: true });
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.resolve(ROOT, out)], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.__frame(t), from + i / fps);
    const buf = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 60 === 0) process.stderr.write(`${demo} ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("wrote", out, n, "frames in", ((Date.now() - t0) / 1000).toFixed(0), "s");
}
await browser.close();
server.close();
