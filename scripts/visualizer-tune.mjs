#!/usr/bin/env node
// Geliştirme aracı: duvar seçme/boyama algoritmasını gerçek fotoğraflarda dener.
//   node scripts/visualizer-tune.mjs <foto> <çıktı.jpg> <hex> <tolerans 0..1> x,y [x,y ...]   (x,y: 0..1 oransal)
import sharp from "sharp";
import { analyze, growRegion, geodesicSplit, layerAlpha, referenceLuminance, render, hexToRgbTuple } from "../src/lib/wall-paint.ts";

const [, , file, out, hex, tolArg, ...taps] = process.argv;
const img = sharp(file).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true });
const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const rgba = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);
let t = performance.now();
const an = analyze(rgba, w, h);
const tAnalyze = performance.now() - t;
let labels = new Uint8Array(w * h);
t = performance.now();
// "-x,y" hariç tut tohumu
const seeds = taps.map((tap) => {
  const include = !tap.startsWith("-");
  const [x, y] = tap.replace(/^-/, "").split(",").map(Number);
  return { x: x * w, y: y * h, include };
});
for (const sd of seeds.filter((s) => s.include)) {
  const override = process.env.TH ? JSON.parse(process.env.TH) : undefined;
  const m = growRegion(an, sd.x, sd.y, { tolerance: Number(tolArg), override });
  for (let i = 0; i < m.length; i++) if (m[i]) labels[i] = 1;
}
const tGrow = performance.now() - t;
let tSplit = 0;
if (seeds.some((s) => !s.include)) {
  t = performance.now();
  labels = geodesicSplit(an, labels, seeds);
  tSplit = performance.now() - t;
  console.log(`ayırma ${tSplit.toFixed(0)}ms`);
}
t = performance.now();
const alpha = layerAlpha(labels, w, h, 1);
const yRef = referenceLuminance(labels, an.Y, 1);
const res = new Uint8ClampedArray(rgba.length);
render(rgba, an.Y, [{ alpha, rgb: hexToRgbTuple(hex), yRef }], res);
const tRender = performance.now() - t;
// Tıklama noktalarını işaretle
for (const sd of seeds) {
  const cx = Math.round(sd.x), cy = Math.round(sd.y);
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    if (Math.abs(dx) > 1 && Math.abs(dy) > 1) continue;
    const xx = cx + dx, yy = cy + dy;
    if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
    const j = (yy * w + xx) * 4; res[j] = sd.include ? 255 : 255; res[j + 1] = sd.include ? 0 : 255; res[j + 2] = sd.include ? 255 : 0;
  }
}
const left = await sharp(Buffer.from(rgba.buffer), { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
const right = await sharp(Buffer.from(res.buffer), { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
const sheet = await sharp({ create: { width: w * 2 + 10, height: h, channels: 3, background: "#fff" } })
  .composite([{ input: left, left: 0, top: 0 }, { input: right, left: w + 10, top: 0 }])
  .png()
  .toBuffer();
await sharp(sheet).resize({ width: 1600 }).jpeg({ quality: 82 }).toFile(out);
// Gradyan istatistikleri: tıklanan noktanın 40px çevresi (duvar içi)
{
  const cx = Math.round(seeds[0].x), cy = Math.round(seeds[0].y);
  const g = [];
  for (let dy = -40; dy <= 40; dy++) for (let dx = -40; dx <= 40; dx++) {
    const xx = cx + dx, yy = cy + dy;
    if (xx > 0 && yy > 0 && xx < w - 1 && yy < h - 1) g.push(an.grad[yy * w + xx]);
  }
  g.sort((a, b) => a - b);
  const q = (p) => g[Math.floor(g.length * p)].toFixed(2);
  console.log(`duvar içi gradyan p50 ${q(0.5)} p90 ${q(0.9)} p99 ${q(0.99)}`);
}
if (process.env.PROBE) {
  // PROBE="x,y;x,y" noktalarındaki gradyan ve Lab
  for (const pt of process.env.PROBE.split(";")) {
    const [x, y] = pt.split(",").map(Number);
    const i = Math.round(y * h) * w + Math.round(x * w);
    console.log(`probe ${pt}: grad ${an.grad[i].toFixed(2)} L ${an.L[i].toFixed(1)} a ${an.A[i].toFixed(1)} b ${an.B[i].toFixed(1)}`);
  }
}
console.log(`${w}x${h} analiz ${tAnalyze.toFixed(0)}ms, seçim ${tGrow.toFixed(0)}ms, boyama ${tRender.toFixed(0)}ms, yRef ${yRef.toFixed(3)}`);
