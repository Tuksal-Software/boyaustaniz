/**
 * "Odanızda deneyin" görselleştiricisinin çekirdeği. Tamamen tarayıcıda çalışır; fotoğraf sunucuya gitmez.
 *
 * 1. analyze()      Fotoğrafı yumuşatılmış Lab renk uzayına çevirir; kenar (gradyan) ve doğrusal parlaklık haritalarını çıkarır.
 * 2. growRegion()   Dokunulan noktadan başlayarak duvarı seçer: ışık-gölge geçişlerine toleranslı, kenarlarda ve
 *                   farklı renkli nesnelerde (koltuk, tablo, parke) durur. Küçük boşlukları kapatır.
 * 3. render()       Seçilen rengi, duvarın kendi ışık-gölgesini ve dokusunu koruyarak uygular
 *                   (yeni piksel = hedef renk × piksel parlaklığı / duvarın referans parlaklığı, doğrusal ışıkta).
 *
 * Tüm diziler satır öncelikli, w*h uzunluğundadır.
 */

export type Analysis = {
  w: number;
  h: number;
  /** Yumuşatılmış Lab (seçim için) */
  L: Float32Array;
  A: Float32Array;
  B: Float32Array;
  /** Lab gradyan büyüklüğü (birim/piksel) */
  grad: Float32Array;
  /** Orijinal fotoğrafın doğrusal parlaklığı 0..1 (gölgeleme için; gürültü bastırmak için hafif yumuşatılmış) */
  Y: Float32Array;
};

// ---------------------------------------------------------------------------
// Renk dönüşümleri

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

const LIN_STEPS = 4096;
const LINEAR_TO_SRGB = new Uint8ClampedArray(LIN_STEPS + 1);
for (let i = 0; i <= LIN_STEPS; i++) {
  const v = i / LIN_STEPS;
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  LINEAR_TO_SRGB[i] = Math.round(s * 255);
}

export function srgbToLinear(v: number): number {
  return SRGB_TO_LINEAR[v & 255];
}

export function linearToSrgb(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 255;
  return LINEAR_TO_SRGB[(v * LIN_STEPS + 0.5) | 0];
}

const labF = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

/** sRGB (0..255) → CIE Lab (D65) */
export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lr = SRGB_TO_LINEAR[r];
  const lg = SRGB_TO_LINEAR[g];
  const lb = SRGB_TO_LINEAR[b];
  const x = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047;
  const y = 0.2126729 * lr + 0.7151522 * lg + 0.072175 * lb;
  const z = (0.0193339 * lr + 0.119192 * lg + 0.9503041 * lb) / 1.08883;
  const fx = labF(x);
  const fy = labF(y);
  const fz = labF(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---------------------------------------------------------------------------
// Yardımcı filtreler

/** Ayrılabilir kutu bulanıklığı (kenarlar tekrarlanır). src ve out aynı dizi olabilir. */
export function boxBlur(src: Float32Array, w: number, h: number, r: number, out: Float32Array = new Float32Array(w * h)): Float32Array {
  if (r < 1) {
    if (out !== src) out.set(src);
    return out;
  }
  const tmp = new Float32Array(w * h);
  const size = 2 * r + 1;
  // yatay
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += src[row + Math.min(w - 1, Math.max(0, k))];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = acc / size;
      acc += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  // dikey
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / size;
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}

/** İkili maske için kare çekirdekli genişletme (dilate) ya da aşındırma (erode). */
function morph(mask: Uint8Array, w: number, h: number, r: number, mode: "dilate" | "erode"): Uint8Array {
  const f = new Float32Array(w * h);
  for (let i = 0; i < f.length; i++) f[i] = mask[i] ? 1 : 0;
  const s = boxBlur(f, w, h, r);
  const out = new Uint8Array(w * h);
  if (mode === "dilate") for (let i = 0; i < out.length; i++) out[i] = s[i] > 1e-4 ? 1 : 0;
  else for (let i = 0; i < out.length; i++) out[i] = s[i] > 1 - 1e-4 ? 1 : 0;
  return out;
}

// ---------------------------------------------------------------------------
// 1. Analiz

/** Bir kanalda i pikselindeki Sobel gradyanının karesi */
function sobel2(ch: Float32Array, i: number, w: number): number {
  const gx = ch[i - w + 1] + 2 * ch[i + 1] + ch[i + w + 1] - ch[i - w - 1] - 2 * ch[i - 1] - ch[i + w - 1];
  const gy = ch[i + w - 1] + 2 * ch[i + w] + ch[i + w + 1] - ch[i - w - 1] - 2 * ch[i - w] - ch[i - w + 1];
  return gx * gx + gy * gy;
}

/**
 * Yalnızca gölgeleme için doğrusal parlaklık haritası (analyze() içindekiyle aynı).
 * Duvar maskesi hazır gelen örnek odada tam analize gerek kalmaz.
 */
export function luminance(rgba: Uint8ClampedArray, w: number, h: number): Float32Array {
  const n = w * h;
  const Y = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    Y[i] = 0.2126729 * SRGB_TO_LINEAR[rgba[j]] + 0.7151522 * SRGB_TO_LINEAR[rgba[j + 1]] + 0.072175 * SRGB_TO_LINEAR[rgba[j + 2]];
  }
  boxBlur(Y, w, h, 1, Y);
  return Y;
}

/** Yumuşak kenarlı kapsama haritasından (0..255) duvarın referans parlaklığı */
export function referenceLuminanceFromAlpha(alpha: Uint8Array, Y: Float32Array): number {
  const labels = new Uint8Array(alpha.length);
  for (let i = 0; i < alpha.length; i++) if (alpha[i] > 127) labels[i] = 1;
  return referenceLuminance(labels, Y, 1);
}

export function analyze(rgba: Uint8ClampedArray, w: number, h: number): Analysis {
  const n = w * h;
  const R = new Float32Array(n);
  const G = new Float32Array(n);
  const Bc = new Float32Array(n);
  const Y = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const r = rgba[j];
    const g = rgba[j + 1];
    const b = rgba[j + 2];
    R[i] = r;
    G[i] = g;
    Bc[i] = b;
    Y[i] = 0.2126729 * SRGB_TO_LINEAR[r] + 0.7151522 * SRGB_TO_LINEAR[g] + 0.072175 * SRGB_TO_LINEAR[b];
  }
  // Doku ve JPEG gürültüsünü bastır (yarıçap görüntü boyutuyla ölçeklenir)
  const r = Math.max(1, Math.round(Math.max(w, h) / 600));
  // Gölge haritası: koyu fotoğraflarda açık renk uygulanınca gürültü büyümesin
  boxBlur(Y, w, h, 1, Y);
  boxBlur(R, w, h, r, R);
  boxBlur(G, w, h, r, G);
  boxBlur(Bc, w, h, r, Bc);

  const L = new Float32Array(n);
  const A = new Float32Array(n);
  const B = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const lr = SRGB_TO_LINEAR[R[i] | 0];
    const lg = SRGB_TO_LINEAR[G[i] | 0];
    const lb = SRGB_TO_LINEAR[Bc[i] | 0];
    const fx = labF((0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047);
    const fy = labF(0.2126729 * lr + 0.7151522 * lg + 0.072175 * lb);
    const fz = labF((0.0193339 * lr + 0.119192 * lg + 0.9503041 * lb) / 1.08883);
    L[i] = 116 * fy - 16;
    A[i] = 500 * (fx - fy);
    B[i] = 200 * (fy - fz);
  }

  // Sobel gradyanı (L, a, b birlikte), 1 piksellik basamak ≈ fark
  const grad = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      grad[i] = Math.sqrt(sobel2(L, i, w) + sobel2(A, i, w) + sobel2(B, i, w)) / 8;
    }
  }
  // Kenar satır/sütunlar komşusundan kopyalanır: aksi halde gradyan 0 kalır ve seçim,
  // fotoğrafın kenarı boyunca köşe çizgisinin etrafından dolaşıp sızar.
  if (w > 2 && h > 2) {
    for (let y = 1; y < h - 1; y++) {
      grad[y * w] = grad[y * w + 1];
      grad[y * w + w - 1] = grad[y * w + w - 2];
    }
    for (let x = 0; x < w; x++) {
      grad[x] = grad[w + x];
      grad[(h - 1) * w + x] = grad[(h - 2) * w + x];
    }
  }
  return { w, h, L, A, B, grad, Y };
}

// ---------------------------------------------------------------------------
// 2. Bölge büyütme

export type GrowOptions = {
  /** 0 (sıkı) … 1 (gevşek) */
  tolerance: number;
  /** Eşikleri doğrudan vermek için (ayar ve test) */
  override?: Partial<ReturnType<typeof thresholds>>;
  /** Bu maskede 1 olan pikseller seçime giremez (ör. başka yüzeyler) — isteğe bağlı */
  blocked?: Uint8Array;
};

export function thresholds(tolerance: number) {
  const t = Math.min(1, Math.max(0, tolerance));
  return {
    /** Kenar eşiği (Lab birimi/piksel). Gerçek fotoğraflarda duvar içi gradyan ≈ 0,25–0,55 */
    edge: 0.45 + 0.7 * t,
    /** Tohum rengine kroma (a,b) uzaklığı (nötr duvarlarda ×1,5: beyaz duvarlarda ışığın tonu değişir) */
    chroma: 4 + 6 * t,
    /** Tohum açıklığına (L) uzaklık: gölgeli köşeler ve ışık alan bölümler için */
    light: 14 + 44 * t,
  };
}

export function growRegion(an: Analysis, sx: number, sy: number, opts: GrowOptions): Uint8Array {
  const { w, h, L, A, B, grad } = an;
  const n = w * h;
  const mask = new Uint8Array(n);
  const x0 = Math.min(w - 1, Math.max(0, Math.round(sx)));
  const y0 = Math.min(h - 1, Math.max(0, Math.round(sy)));

  // Tohum: 5x5 ortalaması
  let ls = 0;
  let as = 0;
  let bs = 0;
  let cnt = 0;
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const x = x0 + dx;
      const y = y0 + dy;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const i = y * w + x;
      ls += L[i];
      as += A[i];
      bs += B[i];
      cnt++;
    }
  ls /= cnt;
  as /= cnt;
  bs /= cnt;

  const th = { ...thresholds(opts.tolerance), ...opts.override };
  const seedChroma = Math.hypot(as, bs);
  const chromaT = seedChroma < 10 ? th.chroma * 1.5 : th.chroma;
  const chroma2 = chromaT * chromaT;
  // Tohum bir kenarın üstündeyse kenar eşiği tohumun gradyanına göre biraz gevşer
  const edgeT = Math.max(th.edge, grad[y0 * w + x0] * 1.2);
  const blocked = opts.blocked;

  // Kenar çizgilerini 1 piksel kalınlaştır: zayıf köşe çizgilerindeki tek piksellik boşluklardan sızmayı önler
  const barrier = new Uint8Array(n);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (grad[i] <= edgeT) continue;
      barrier[i] = 1;
      if (x > 0) barrier[i - 1] = 1;
      if (x < w - 1) barrier[i + 1] = 1;
      if (y > 0) barrier[i - w] = 1;
      if (y < h - 1) barrier[i + w] = 1;
    }
  // Tohumun hemen çevresi engel sayılmaz (kullanıcı ince bir kenarın yanına dokunmuş olabilir)
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const x = x0 + dx;
      const y = y0 + dy;
      if (x >= 0 && y >= 0 && x < w && y < h && grad[y * w + x] <= edgeT * 2) barrier[y * w + x] = 0;
    }

  const accept = (i: number) => {
    if (blocked && blocked[i]) return false;
    if (barrier[i]) return false;
    const da = A[i] - as;
    const db = B[i] - bs;
    if (da * da + db * db > chroma2) return false;
    return Math.abs(L[i] - ls) <= th.light;
  };

  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const start = y0 * w + x0;
  mask[start] = 1;
  queue[tail++] = start;
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    if (x > 0 && !mask[i - 1] && accept(i - 1)) {
      mask[i - 1] = 1;
      queue[tail++] = i - 1;
    }
    if (x < w - 1 && !mask[i + 1] && accept(i + 1)) {
      mask[i + 1] = 1;
      queue[tail++] = i + 1;
    }
    if (i >= w && !mask[i - w] && accept(i - w)) {
      mask[i - w] = 1;
      queue[tail++] = i - w;
    }
    if (i < n - w && !mask[i + w] && accept(i + w)) {
      mask[i + w] = 1;
      queue[tail++] = i + w;
    }
  }

  return cleanMask(mask, w, h, blocked);
}

/** Kapatma (küçük çatlak/benekleri doldurur) + kenara değmeyen küçük delikleri doldurma. */
export function cleanMask(mask: Uint8Array, w: number, h: number, blocked?: Uint8Array): Uint8Array {
  const r = Math.max(1, Math.round(Math.max(w, h) / 500));
  let out = morph(morph(mask, w, h, r, "dilate"), w, h, r, "erode");
  if (blocked) for (let i = 0; i < out.length; i++) if (blocked[i]) out[i] = 0;
  out = fillSmallHoles(out, w, h, Math.round(w * h * 0.0004));
  return out;
}

export function fillSmallHoles(mask: Uint8Array, w: number, h: number, maxArea: number): Uint8Array {
  const n = w * h;
  const seen = new Uint8Array(n);
  const queue = new Int32Array(n);
  const out = mask.slice();
  for (let s = 0; s < n; s++) {
    if (mask[s] || seen[s]) continue;
    // Seçili olmayan bir bileşeni dolaş
    let head = 0;
    let tail = 0;
    queue[tail++] = s;
    seen[s] = 1;
    let touchesBorder = false;
    while (head < tail) {
      const i = queue[head++];
      const x = i % w;
      const y = (i / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesBorder = true;
      if (x > 0 && !mask[i - 1] && !seen[i - 1]) {
        seen[i - 1] = 1;
        queue[tail++] = i - 1;
      }
      if (x < w - 1 && !mask[i + 1] && !seen[i + 1]) {
        seen[i + 1] = 1;
        queue[tail++] = i + 1;
      }
      if (y > 0 && !mask[i - w] && !seen[i - w]) {
        seen[i - w] = 1;
        queue[tail++] = i - w;
      }
      if (y < h - 1 && !mask[i + w] && !seen[i + w]) {
        seen[i + w] = 1;
        queue[tail++] = i + w;
      }
    }
    if (!touchesBorder && tail <= maxArea) for (let k = 0; k < tail; k++) out[queue[k]] = 1;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Dahil et / hariç tut: rakip tohumlarla jeodezik ayırma

export type Seed = { x: number; y: number; include: boolean };

/**
 * region içindeki her pikseli, kenarlardan en az geçerek ulaşılan tohuma atar ve "dahil" tohumlarına düşenleri döndürür.
 * Yumuşak köşelerde (beyaz duvar–beyaz tavan) bile sınır, iki tohum arasındaki en güçlü kenar sırtına oturur.
 * Adım maliyeti yalnızca hedef piksele bağlı olduğundan her piksel bir kez kesinleşir (kova kuyruğu, O(n)).
 * `keepUnreached`: hiçbir tohumun ulaşamadığı (ayrık) parçalar atılmaz, olduğu gibi kalır.
 */
export function geodesicSplit(an: Analysis, region: Uint8Array, seeds: Seed[], keepUnreached = false): Uint8Array {
  const owner = geodesicOwners(an, region, seeds);
  const n = an.w * an.h;
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = owner[i] === 1 || (keepUnreached && region[i] && !owner[i]) ? 1 : 0;
  return cleanMask(out, an.w, an.h);
}

/** Bölge pikselleri en yakın (kenar ağırlıklı) tohuma göre: 0 ulaşılmadı, 1 dahil, 2 hariç */
function geodesicOwners(an: Analysis, region: Uint8Array, seeds: Seed[]): Uint8Array {
  const { w, h, grad } = an;
  const n = w * h;
  const owner = new Uint8Array(n); // 0: yok, 1: dahil, 2: hariç
  const dist = new Int32Array(n);
  const next = new Int32Array(n).fill(-1);
  const B = 256;
  const head = new Int32Array(B).fill(-1);
  const tail = new Int32Array(B).fill(-1);
  let pending = 0;

  // Duvar içinde (g < 0,4) adım maliyeti ≈ 1: sınır mesafeye göre değil kenara göre belirlensin.
  // Zayıf köşe çizgileri (g ≈ 0,8–1,2) bile yüzlerce piksellik yola bedel.
  const cost = (i: number) => {
    const t = (grad[i] - 0.4) / 0.8;
    if (t <= 0) return 1;
    return 1 + ((254 * Math.min(1, t * t)) | 0);
  };
  const push = (i: number, d: number, o: number) => {
    owner[i] = o;
    dist[i] = d;
    const b = d % B;
    if (tail[b] === -1) head[b] = i;
    else next[tail[b]] = i;
    tail[b] = i;
    next[i] = -1;
    pending++;
  };

  for (const s of seeds) {
    const cx = Math.round(s.x);
    const cy = Math.round(s.y);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const i = y * w + x;
        if (!region[i] || owner[i]) continue;
        push(i, 0, s.include ? 1 : 2);
      }
  }

  let cur = 0;
  while (pending > 0) {
    let b = cur % B;
    while (head[b] === -1) {
      cur++;
      b = cur % B;
    }
    const p = head[b];
    head[b] = next[p];
    if (head[b] === -1) tail[b] = -1;
    pending--;
    const x = p % w;
    const o = owner[p];
    const d = dist[p];
    if (x > 0 && region[p - 1] && !owner[p - 1]) push(p - 1, d + cost(p - 1), o);
    if (x < w - 1 && region[p + 1] && !owner[p + 1]) push(p + 1, d + cost(p + 1), o);
    if (p >= w && region[p - w] && !owner[p - w]) push(p - w, d + cost(p - w), o);
    if (p < n - w && region[p + w] && !owner[p + w]) push(p + w, d + cost(p + w), o);
  }
  return owner;
}

/** Bölgede (x, y) noktasını içeren 4-bağlı parça */
export function connectedComponent(region: Uint8Array, w: number, h: number, x: number, y: number): Uint8Array {
  const out = new Uint8Array(w * h);
  const start = Math.round(y) * w + Math.round(x);
  if (start < 0 || start >= w * h || !region[start]) return out;
  const stack = [start];
  out[start] = 1;
  while (stack.length) {
    const p = stack.pop()!;
    const px = p % w;
    for (const q of [px > 0 ? p - 1 : -1, px < w - 1 ? p + 1 : -1, p >= w ? p - w : -1, p < w * h - w ? p + w : -1]) {
      if (q >= 0 && region[q] && !out[q]) {
        out[q] = 1;
        stack.push(q);
      }
    }
  }
  return out;
}

/**
 * Dahil/hariç sınırının bir kenara (köşe, tavan çizgisi, pervaz) oturup oturmadığı:
 * sınır boyunca gradyanın medyanı, bölgenin kendi dokusunun (gürültü) belirgin üstündeyse kenardır.
 * Sınır yoksa (hariç dokunuşu ayrı bir parçadaysa) bölme zaten temizdir: true.
 */
export function splitFollowsEdge(an: Analysis, region: Uint8Array, owner: Uint8Array): boolean {
  const { w, h, grad } = an;
  const n = w * h;
  const boundary: number[] = [];
  const inside: number[] = [];
  for (let i = 0; i < n; i++) {
    if (!region[i]) continue;
    if ((i & 7) === 0) inside.push(grad[i]);
    if (owner[i] !== 2) continue;
    const x = i % w;
    for (const q of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < n - w ? i + w : -1]) {
      if (q >= 0 && owner[q] === 1) boundary.push(Math.max(grad[i], grad[q]));
    }
  }
  if (!boundary.length) return true;
  const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0;
  return median(boundary) >= Math.max(EDGE_MIN, 2 * median(inside));
}

/** Kenar sayılacak en düşük gradyan (Lab birim/piksel): düz duvar gürültüsü ~0,3–0,4, zayıf köşe çizgisi ~0,8+ */
const EDGE_MIN = 0.6;

/** Boyama dokunuşuna bu kadar yakın (görüntü köşegeninin oranı) bir dokunuş "aynı yere tekrar dokunma" sayılır */
export const UNDO_RADIUS = 0.07;

/**
 * Boyalı bölgeden dokunulan yeri çıkarır.
 * - Dokunuşla boyama dokunuşları arasında gerçek bir kenar varsa (taşma: tavan, kapı, komşu duvar)
 *   yalnızca o tarafı çıkarır; sınır kenara oturur.
 * - Kenar yoksa ve dokunuş bir boyama dokunuşunun hemen yanındaysa ("aynı yere tekrar dokundu")
 *   dokunulan bağlı boyalı parçanın tamamını çıkarır (`whole`): düz bir duvarı ortadan ikiye bölen
 *   bir kesik yerine boyama geri alınır. O parçadaki boyama dokunuşları artık geçersizdir.
 * - Kenar yoksa ve dokunuş uzaktaysa en yakın dokunuşa göre böler (beyaz duvar–beyaz tavan gibi
 *   köşenin fotoğrafta neredeyse görünmediği durumlar; kullanıcı taşan yere dokunarak düzeltir).
 */
export function removeAt(an: Analysis, region: Uint8Array, includes: Seed[], at: Seed): { labels: Uint8Array; whole: Uint8Array | null } {
  const { w, h } = an;
  const owner = geodesicOwners(an, region, [...includes, { ...at, include: false }]);
  const radius = UNDO_RADIUS * Math.hypot(w, h);
  const nearPaintTap = includes.some((s) => Math.hypot(s.x - at.x, s.y - at.y) <= radius);
  // Tam aynı noktaya dokunulduysa hariç tarafına hiç piksel düşmez (boyama tohumu orayı önce almıştır):
  // bu da "aynı yere tekrar dokunma"dır, bölünecek bir şey yok
  const excludeReached = owner.includes(2);
  if (!nearPaintTap || (excludeReached && splitFollowsEdge(an, region, owner))) {
    const out = new Uint8Array(w * h);
    for (let i = 0; i < out.length; i++) out[i] = owner[i] === 1 || (region[i] && !owner[i]) ? 1 : 0;
    return { labels: cleanMask(out, w, h), whole: null };
  }
  const part = connectedComponent(region, w, h, at.x, at.y);
  const labels = region.slice();
  for (let i = 0; i < labels.length; i++) if (part[i]) labels[i] = 0;
  return { labels, whole: part };
}

// ---------------------------------------------------------------------------
// Fırça

/** labels içinde (cx,cy) merkezli r yarıçaplı daireyi value ile boyar. */
export function paintDisc(labels: Uint8Array, w: number, h: number, cx: number, cy: number, r: number, value: number) {
  const r2 = r * r;
  const x0 = Math.max(0, Math.floor(cx - r));
  const x1 = Math.min(w - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r));
  const y1 = Math.min(h - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      if (dx * dx + dy * dy <= r2) labels[y * w + x] = value;
    }
  }
}

/** İki nokta arasını aralıksız boyar. */
export function paintStroke(labels: Uint8Array, w: number, h: number, x0: number, y0: number, x1: number, y1: number, r: number, value: number) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(dist / Math.max(1, r * 0.35)));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    paintDisc(labels, w, h, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, value);
  }
}

// ---------------------------------------------------------------------------
// 3. Boyama

export type Layer = {
  /** 0..255 yumuşatılmış kapsama */
  alpha: Uint8Array;
  /** Hedef renk (sRGB 0..255) */
  rgb: [number, number, number];
  /** Duvarın referans parlaklığı (bu parlaklıktaki piksel tam olarak hedef rengi alır) */
  yRef: number;
};

/** labels === id olan pikseller için yumuşak kenarlı kapsama haritası. */
export function layerAlpha(labels: Uint8Array, w: number, h: number, id: number): Uint8Array {
  const f = new Float32Array(w * h);
  let any = false;
  for (let i = 0; i < f.length; i++)
    if (labels[i] === id) {
      f[i] = 255;
      any = true;
    }
  const out = new Uint8Array(w * h);
  if (!any) return out;
  boxBlur(f, w, h, 1, f);
  for (let i = 0; i < f.length; i++) out[i] = f[i] + 0.5;
  return out;
}

/**
 * Duvarın referans parlaklığı: seçili piksellerin %70'lik dilimi.
 * Böylece duvarın aydınlık bölümü kartela rengini birebir alır, gölgede kalan bölümler doğal olarak koyulaşır.
 */
export function referenceLuminance(labels: Uint8Array, Y: Float32Array, id: number): number {
  let count = 0;
  for (let i = 0; i < labels.length; i++) if (labels[i] === id) count++;
  if (!count) return 1;
  const step = Math.max(1, Math.floor(count / 20000));
  const sample: number[] = [];
  let k = 0;
  for (let i = 0; i < labels.length; i++)
    if (labels[i] === id) {
      if (k++ % step === 0) sample.push(Y[i]);
    }
  sample.sort((a, b) => a - b);
  return Math.max(0.02, sample[Math.min(sample.length - 1, Math.floor(sample.length * 0.7))]);
}

/** Orijinal görüntünün üstüne katmanları uygular ve out'a yazar (RGBA). */
export function render(orig: Uint8ClampedArray, Y: Float32Array, layers: Layer[], out: Uint8ClampedArray) {
  out.set(orig);
  for (const layer of layers) {
    const { alpha, yRef } = layer;
    const tr = SRGB_TO_LINEAR[layer.rgb[0]];
    const tg = SRGB_TO_LINEAR[layer.rgb[1]];
    const tb = SRGB_TO_LINEAR[layer.rgb[2]];
    const inv = 1 / yRef;
    // Çok koyu duvar fotoğraflarında (yRef küçük) gölge/gürültü abartılmasın
    const gamma = 0.75 + 0.25 * Math.min(1, yRef / 0.2);
    for (let i = 0, j = 0; i < alpha.length; i++, j += 4) {
      const a = alpha[i];
      if (!a) continue;
      let s = 1 + (Y[i] * inv - 1) * gamma;
      if (s < 0) s = 0;
      else if (s > 1.6) s = 1.6;
      const nr = linearToSrgb(tr * s);
      const ng = linearToSrgb(tg * s);
      const nb = linearToSrgb(tb * s);
      if (a === 255) {
        out[j] = nr;
        out[j + 1] = ng;
        out[j + 2] = nb;
      } else {
        const t = a / 255;
        out[j] = out[j] + (nr - out[j]) * t;
        out[j + 1] = out[j + 1] + (ng - out[j + 1]) * t;
        out[j + 2] = out[j + 2] + (nb - out[j + 2]) * t;
      }
    }
  }
}

/** Seçimi henüz renklenmemiş yüzey için yarı saydam vurgu katmanı (seçimi göstermek için). */
export function renderHighlight(out: Uint8ClampedArray, alpha: Uint8Array, rgb: [number, number, number], strength = 0.45) {
  for (let i = 0, j = 0; i < alpha.length; i++, j += 4) {
    const a = alpha[i];
    if (!a) continue;
    const t = (a / 255) * strength;
    out[j] = out[j] + (rgb[0] - out[j]) * t;
    out[j + 1] = out[j + 1] + (rgb[1] - out[j + 1]) * t;
    out[j + 2] = out[j + 2] + (rgb[2] - out[j + 2]) * t;
  }
}
