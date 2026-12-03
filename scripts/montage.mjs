// Parça görüntüleri yan yana birleştirir: node scripts/montage.mjs <out.png> <img...>
import sharp from "sharp";
const [, , out, ...files] = process.argv;
const metas = await Promise.all(files.map((f) => sharp(f).metadata()));
const gap = 16;
const width = metas.reduce((a, m) => a + m.width, 0) + gap * (files.length - 1);
const height = Math.max(...metas.map((m) => m.height));
let left = 0;
const composite = files.map((f, i) => {
  const c = { input: f, left, top: 0 };
  left += metas[i].width + gap;
  return c;
});
await sharp({ create: { width, height, channels: 3, background: "#888" } }).composite(composite).png().toFile(out);
console.log(out, width, height);
