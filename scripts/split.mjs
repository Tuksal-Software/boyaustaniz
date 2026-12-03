// Uzun tam sayfa görüntüsünü (isteğe bağlı küçültüp) parçalara böler:
//   node scripts/split.mjs <png> <prefix> [h=1800] [scale=1]
import sharp from "sharp";
const [, , file, prefix, hArg, scaleArg] = process.argv;
const H = Number(hArg ?? 1800);
const scale = Number(scaleArg ?? 1);
const meta = await sharp(file).metadata();
const width = Math.round(meta.width * scale);
const buf = scale === 1 ? await sharp(file).toBuffer() : await sharp(file).resize({ width }).toBuffer();
const { height } = await sharp(buf).metadata();
let n = 0;
for (let y = 0; y < height; y += H) {
  await sharp(buf).extract({ left: 0, top: y, width, height: Math.min(H, height - y) }).toFile(`${prefix}-${n++}.png`);
}
console.log(width, height, n);
