// Renk kartelası verisini (data/colors/*.json) sayfanın kullandığı sıkıştırılmış
// biçime dönüştürür. Çalıştırma: `npm run build:colors`
//
// Çıktılar:
//   public/data/colors/<marka>-<kapsam>.json   → istemci tarafında, ihtiyaç anında yüklenir
//   src/content/colors-summary.ts              → aile listesi, sayılar ve örnek tonlar (sunucuda render)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const FAMILY_ORDER = [
  "Beyaz",
  "Gri",
  "Bej",
  "Kahverengi",
  "Sarı",
  "Turuncu",
  "Kırmızı",
  "Pembe",
  "Mor",
  "Mavi",
  "Turkuaz",
  "Yeşil",
];

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hue(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

const RAL_ORDER = ["Sarı ve bej", "Turuncu", "Kırmızı", "Mor", "Mavi", "Yeşil", "Gri", "Kahverengi", "Beyaz ve siyah"];

function build(list, { order = FAMILY_ORDER, byCode = false } = {}) {
  const byFamily = new Map();
  for (const c of list) {
    const hex = c.hex.toUpperCase().replace("#", "");
    if (!/^[0-9A-F]{6}$/.test(hex)) throw new Error(`Geçersiz hex: ${c.name} ${c.hex}`);
    if (!byFamily.has(c.family)) byFamily.set(c.family, []);
    byFamily.get(c.family).push(byCode ? [c.name, hex, c.code] : [c.name, hex]);
  }
  const families = [...byFamily.keys()]
    .sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map((name) => {
      // RAL: kod sırası (ustalar kodla arar). Diğerleri: açıktan koyuya; benzer açıklıkta tonlar renk açısına göre yan yana
      const colors = byCode
        ? byFamily
            .get(name)
            .sort((a, b) => a[2].localeCompare(b[2]))
            .map(([n, h]) => [n, h])
        : byFamily
            .get(name)
            .map((c) => ({ c, l: luminance(c[1]), h: hue(c[1]) }))
            .sort((a, b) => b.l - a.l || a.h - b.h)
            .map(({ c }) => c);
      return { name, colors };
    });
  return families;
}

function sample(colors, n) {
  if (colors.length <= n) return colors.map((c) => c[1]);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(colors[Math.round((i * (colors.length - 1)) / (n - 1))][1]);
  }
  return out;
}

const filli = read("data/colors/filli.json");
const permolit = read("data/colors/permolit.json");
const ral = read("data/colors/ral.json");

const sets = [
  { id: "filli-ic", brand: "Filli Boya", scope: "İç cephe", list: filli.interior },
  { id: "filli-dis", brand: "Filli Boya", scope: "Dış cephe", list: filli.exterior },
  { id: "permolit-ic", brand: "Permolit", scope: "İç cephe", list: permolit.interior },
  { id: "permolit-dis", brand: "Permolit", scope: "Dış cephe", list: permolit.exterior },
  { id: "ral-klasik", brand: "RAL", scope: "Klasik", list: ral.colors, opts: { order: RAL_ORDER, byCode: true } },
];

const outDir = join(root, "public/data/colors");
mkdirSync(outDir, { recursive: true });

const summary = [];
for (const set of sets) {
  const families = build(set.list, set.opts);
  const total = families.reduce((s, f) => s + f.colors.length, 0);
  writeFileSync(join(outDir, `${set.id}.json`), JSON.stringify({ id: set.id, families }));
  summary.push({
    id: set.id,
    brand: set.brand,
    scope: set.scope,
    total,
    families: families.map((f) => ({
      name: f.name,
      count: f.colors.length,
      // Aile kartı için ortadaki doygun ton + birkaç örnek
      key: f.colors[Math.floor(f.colors.length * 0.62)][1],
      samples: sample(f.colors, 7),
    })),
  });
  console.log(`${set.id}: ${total} renk, ${families.length} aile`);
}

const ts = `// Bu dosya scripts/build-colors.mjs tarafından üretilir. Elle düzenlemeyin.
export type PaletteFamilySummary = { name: string; count: number; key: string; samples: string[] };
export type PaletteSetId = "filli-ic" | "filli-dis" | "permolit-ic" | "permolit-dis" | "ral-klasik";
export type PaletteSummary = { id: PaletteSetId; brand: string; scope: string; total: number; families: PaletteFamilySummary[] };

export const paletteSummaries: PaletteSummary[] = ${JSON.stringify(summary, null, 2)};
`;
writeFileSync(join(root, "src/content/colors-summary.ts"), ts);
console.log("src/content/colors-summary.ts yazıldı");
