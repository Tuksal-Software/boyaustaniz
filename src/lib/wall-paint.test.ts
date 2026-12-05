import { describe, expect, it } from "vitest";
import {
  analyze,
  fillSmallHoles,
  geodesicSplit,
  growRegion,
  layerAlpha,
  linearToSrgb,
  paintStroke,
  referenceLuminance,
  removeAt,
  render,
  rgbToLab,
  srgbToLinear,
} from "./wall-paint";

/**
 * Sentetik oda (200x150):
 *  - Duvar: bej (#D9CBB0), soldan sağa %35 kararan gölge (pencere ışığı gibi), hafif gürültü
 *  - Sağ altta koyu mavi koltuk
 *  - Duvarın ortasında beyaz çerçeveli tablo
 *  - Alt 25 piksel: ahşap zemin
 */
function scene() {
  const w = 200;
  const h = 150;
  const data = new Uint8ClampedArray(w * h * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff - 0.5) * 4;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4;
      let c: [number, number, number];
      if (y >= 125) c = [150, 100, 60]; // zemin
      else if (x >= 130 && y >= 85) c = [30, 50, 110]; // koltuk
      else if (x >= 70 && x < 110 && y >= 30 && y < 70) {
        const frame = x < 73 || x >= 107 || y < 33 || y >= 67;
        c = frame ? [250, 250, 250] : [180, 40, 40]; // tablo
      } else {
        const shade = 1 - 0.35 * (x / w);
        c = [217 * shade + rnd(), 203 * shade + rnd(), 176 * shade + rnd()];
      }
      data[j] = c[0];
      data[j + 1] = c[1];
      data[j + 2] = c[2];
      data[j + 3] = 255;
    }
  return { w, h, data };
}

const at = (mask: Uint8Array, w: number, x: number, y: number) => mask[y * w + x];

describe("renk dönüşümleri", () => {
  it("sRGB ↔ doğrusal gidiş-dönüş kayıpsız", () => {
    for (const v of [0, 1, 17, 64, 128, 200, 254, 255]) expect(linearToSrgb(srgbToLinear(v))).toBe(v);
  });
  it("Lab: beyaz ≈ (100,0,0), siyah = (0,0,0)", () => {
    const [l, a, b] = rgbToLab(255, 255, 255);
    expect(l).toBeCloseTo(100, 0);
    expect(Math.abs(a)).toBeLessThan(0.5);
    expect(Math.abs(b)).toBeLessThan(0.5);
    expect(rgbToLab(0, 0, 0)[0]).toBeCloseTo(0, 5);
  });
});

describe("duvar seçimi", () => {
  const { w, h, data } = scene();
  const an = analyze(data, w, h);

  it("gölgeli duvarın tamamını seçer; koltuk, tablo ve zemine taşmaz", () => {
    const mask = growRegion(an, 20, 20, { tolerance: 0.5 });
    // Duvarın aydınlık ve gölgeli uçları
    expect(at(mask, w, 5, 5)).toBe(1);
    expect(at(mask, w, 190, 10)).toBe(1);
    expect(at(mask, w, 120, 110)).toBe(1);
    // Nesneler
    expect(at(mask, w, 160, 110)).toBe(0); // koltuk
    expect(at(mask, w, 90, 50)).toBe(0); // tablo
    expect(at(mask, w, 71, 50)).toBe(0); // çerçeve
    expect(at(mask, w, 50, 140)).toBe(0); // zemin
    let count = 0;
    for (const v of mask) count += v;
    // Duvar alanı ≈ 200*125 − koltuk(70*40) − tablo(40*40) = 20.600
    expect(count).toBeGreaterThan(19000);
    expect(count).toBeLessThan(21500);
  });

  it("düşük toleransta gölgeli uca kadar gitmez, yüksek toleransta gider", () => {
    const tight = growRegion(an, 10, 20, { tolerance: 0 });
    const loose = growRegion(an, 10, 20, { tolerance: 1 });
    const sum = (m: Uint8Array) => m.reduce((a, b) => a + b, 0);
    expect(sum(tight)).toBeLessThan(sum(loose));
  });

  it("engellenen (başka yüzeye ait) piksellere girmez", () => {
    const blocked = new Uint8Array(w * h);
    for (let y = 0; y < 125; y++) for (let x = 0; x < 40; x++) blocked[y * w + x] = 1;
    const mask = growRegion(an, 60, 20, { tolerance: 0.5, blocked });
    expect(at(mask, w, 10, 10)).toBe(0);
    expect(at(mask, w, 60, 20)).toBe(1);
  });

  it("koltuğa dokunulunca yalnızca koltuk seçilir", () => {
    const mask = growRegion(an, 160, 100, { tolerance: 0.5 });
    expect(at(mask, w, 160, 110)).toBe(1);
    expect(at(mask, w, 20, 20)).toBe(0);
  });
});

describe("delik doldurma", () => {
  it("küçük kapalı delikleri doldurur, büyükleri ve kenara değenleri bırakır", () => {
    const w = 50;
    const h = 50;
    const m = new Uint8Array(w * h).fill(1);
    m[25 * w + 25] = 0; // tek piksellik delik
    for (let y = 5; y < 20; y++) for (let x = 5; x < 20; x++) m[y * w + x] = 0; // 225 px'lik büyük delik
    for (let y = 40; y < 50; y++) m[y * w + 2] = 0; // kenara değen çizgi
    const out = fillSmallHoles(m, w, h, 20);
    expect(out[25 * w + 25]).toBe(1);
    expect(out[10 * w + 10]).toBe(0);
    expect(out[45 * w + 2]).toBe(0);
  });
});

describe("fırça", () => {
  it("iki nokta arasını boşluksuz boyar", () => {
    const w = 100;
    const h = 20;
    const labels = new Uint8Array(w * h);
    paintStroke(labels, w, h, 5, 10, 95, 10, 3, 2);
    for (let x = 5; x <= 95; x++) expect(labels[10 * w + x]).toBe(2);
    expect(labels[0]).toBe(0);
  });
});

describe("boyama", () => {
  const { w, h, data } = scene();
  const an = analyze(data, w, h);
  const mask = growRegion(an, 20, 20, { tolerance: 0.5 });
  const labels = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) if (mask[i]) labels[i] = 1;
  const alpha = layerAlpha(labels, w, h, 1);
  const yRef = referenceLuminance(labels, an.Y, 1);
  const target: [number, number, number] = [60, 110, 160]; // mavi
  const out = new Uint8ClampedArray(data.length);
  render(data, an.Y, [{ alpha, rgb: target, yRef }], out);
  const px = (x: number, y: number) => Array.from(out.slice((y * w + x) * 4, (y * w + x) * 4 + 3));

  it("seçili duvar hedef renge döner, gölge korunur", () => {
    const lit = px(40, 20);
    const dark = px(185, 20);
    // Mavi baskın
    expect(lit[2]).toBeGreaterThan(lit[0] + 50);
    expect(dark[2]).toBeGreaterThan(dark[0] + 30);
    // Gölgeli uç daha koyu
    expect(dark[2]).toBeLessThan(lit[2]);
    // Referans parlaklığa yakın bölgede renk hedefe yakın (±30)
    const ref = px(Math.round(w * 0.3 * 0.5), 20);
    for (let c = 0; c < 3; c++) expect(Math.abs(ref[c] - target[c])).toBeLessThan(40);
  });

  it("seçilmeyen nesneler değişmez", () => {
    const sofa = px(160, 110);
    expect(sofa).toEqual([30, 50, 110]);
    const art = px(90, 50);
    expect(art).toEqual([180, 40, 40]);
  });

  it("kenar yumuşatma: maske sınırında kısmi kapsama", () => {
    let partial = 0;
    for (const a of alpha) if (a > 0 && a < 255) partial++;
    expect(partial).toBeGreaterThan(100);
  });
});

describe("hariç tutma (jeodezik ayırma)", () => {
  /**
   * Beyaz tavan (üst 40 px) ile beyaz duvar arasında yalnızca hafif bir köşe çizgisi var; renkleri neredeyse aynı.
   * Seçim taşmış olsa bile (bölgenin tamamı) hariç tohumu tavanı çizgiden ayırmalı.
   */
  const w = 160;
  const h = 120;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4;
      const v = y < 40 ? 238 : y === 40 || y === 41 ? 226 : 233;
      data[j] = v;
      data[j + 1] = v;
      data[j + 2] = v - 4;
      data[j + 3] = 255;
    }
  const an = analyze(data, w, h);

  it("bölge büyütme köşe çizgisini fotoğrafın kenarından dolanarak geçmez", () => {
    const m = growRegion(an, 80, 90, { tolerance: 0.7 });
    expect(at(m, w, 80, 90)).toBe(1);
    for (const x of [0, 1, 80, 158, 159]) expect(at(m, w, x, 20)).toBe(0);
  });

  it("hariç tohumu sınırı köşe çizgisine oturtur", () => {
    const region = new Uint8Array(w * h).fill(1);
    const out = geodesicSplit(an, region, [
      { x: 80, y: 90, include: true },
      { x: 30, y: 8, include: false },
    ]);
    // Tavan hariç, duvar dahil; sınır çizgi civarında (±3 px)
    for (const x of [5, 80, 155]) {
      expect(at(out, w, x, 10)).toBe(0);
      expect(at(out, w, x, 30)).toBe(0);
      expect(at(out, w, x, 46)).toBe(1);
      expect(at(out, w, x, 110)).toBe(1);
    }
  });

  it("boyama dokunuşunun yanına tekrar dokunmak o boyamayı tümden kaldırır (düz duvar ortadan bölünmez)", () => {
    // Çizginin altındaki düz duvar: boyalı bölge yalnızca duvar
    const region = new Uint8Array(w * h);
    for (let y = 46; y < h; y++) for (let x = 0; x < w; x++) region[y * w + x] = 1;
    const paint = { x: 30, y: 90, include: true };
    const near = removeAt(an, region, [paint], { x: 38, y: 95, include: false });
    expect(near.whole).not.toBeNull();
    expect(near.labels.includes(1)).toBe(false);
    // Tam aynı noktaya dokunmak da geri alır (hariç tarafına piksel düşmese bile)
    const same = removeAt(an, region, [paint], { x: 30, y: 90, include: false });
    expect(same.whole).not.toBeNull();
    expect(same.labels.includes(1)).toBe(false);
    // Uzaktaki dokunuş eskisi gibi böler (taşma düzeltme davranışı korunur)
    const far = removeAt(an, region, [paint], { x: 140, y: 90, include: false });
    expect(far.whole).toBeNull();
    expect(at(far.labels, w, 30, 90)).toBe(1);
    expect(at(far.labels, w, 140, 90)).toBe(0);
  });

  it("dokunuş yakında olsa da arada gerçek kenar varsa yalnızca kenarın öte yanı çıkar", () => {
    const region = new Uint8Array(w * h).fill(1); // duvar + taşan tavan
    const out = removeAt(an, region, [{ x: 30, y: 47, include: true }], { x: 30, y: 36, include: false });
    expect(out.whole).toBeNull();
    for (const x of [5, 80, 155]) {
      expect(at(out.labels, w, x, 10)).toBe(0);
      expect(at(out.labels, w, x, 100)).toBe(1);
    }
  });

  it("keepUnreached: hiçbir tohumun ulaşmadığı ayrık parça korunur", () => {
    const region = new Uint8Array(w * h);
    for (let y = 60; y <= 110; y++) {
      for (let x = 5; x <= 40; x++) region[y * w + x] = 1;
      for (let x = 115; x <= 155; x++) region[y * w + x] = 1;
    }
    const seeds = [{ x: 20, y: 80, include: false }];
    const dropped = geodesicSplit(an, region, seeds);
    const kept = geodesicSplit(an, region, seeds, true);
    expect(at(dropped, w, 135, 85)).toBe(0);
    expect(at(kept, w, 135, 85)).toBe(1);
    // Hariç tohumunun bulunduğu parça her iki durumda da çıkarılır
    expect(at(kept, w, 20, 80)).toBe(0);
    expect(at(dropped, w, 20, 80)).toBe(0);
  });
});
