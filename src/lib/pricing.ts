/**
 * Boya Ustanız fiyat motoru.
 *
 * Model: boyanacak yüzey alanı × birim fiyat × koşul çarpanları.
 * Daire için duvar alanı = net taban alanı × 2,7 (piyasada yerleşik kabul),
 * tavan alanı = taban alanı. Tüm birim fiyatlar tek yerden (PRICING) yönetilir.
 *
 * Çıktı kesin fiyat değildir; keşif sonrası yazılı sabit teklif verilir.
 */
import type { JobKind } from "@/content/catalog";

export type Material = "iscilik" | "ekonomik" | "standart" | "premium";
export type Condition = "iyi" | "orta" | "kotu";
/** Boya markası: Filli Boya daha pahalı, Permolit daha ekonomik (yalnızca malzeme kalemini etkiler) */
export type Brand = "filli" | "permolit";

export const PRICING = {
  /** Duvar, TL / boyanan m² (2 kat) */
  wall: { iscilik: 55, ekonomik: 78, standart: 98, premium: 126 } satisfies Record<Material, number>,
  /** Tavan, TL / m² (2 kat) */
  ceiling: { iscilik: 30, ekonomik: 46, standart: 50, premium: 58 } satisfies Record<Material, number>,
  /** Markaya göre malzeme (boya + sarf) çarpanı; işçilik değişmez */
  brands: { filli: 1, permolit: 0.8 } satisfies Record<Brand, number>,
  wallFactor: 2.7,
  highCeilingFactor: 1.2,
  surcharges: {
    furnished: 0.18,
    darkColor: 0.12,
    offHours: 0.15,
    condition: { iyi: 0, orta: 0.12, kotu: 0.28 } satisfies Record<Condition, number>,
  },
  /** Aralık genişliği (orta değerin ± yüzdesi) */
  spread: { iyi: 0.1, orta: 0.14, kotu: 0.2 } satisfies Record<Condition, number>,
  minimum: {
    daire: 6500,
    oda: 4000,
    dograma: 4500,
    mutfak: 7500,
    cephe: 40000,
    merdiven: 15000,
    isyeri: 8000,
  } satisfies Record<JobKind, number>,
  room: {
    /** Oda taban alanı (m²) */
    floor: { kucuk: 9, orta: 14, buyuk: 20 },
    /** Tek bir vurgu duvarının alanı (m²) */
    accentWall: { kucuk: 8, orta: 11, buyuk: 14 },
    height: 2.65,
    openings: 3.5,
  },
  dograma: {
    door: { standart: 1450, lake: 1950 },
    skirting: { standart: 65, lake: 85 },
  },
  mutfak: {
    front: { standart: 900, lake: 1250 },
    membrane: 0.2,
    body: 0.18,
  },
  cephe: {
    perM2: { akrilik: 240, silikonlu: 300 },
    floorHeight: 3,
    perimeterFactor: 1.1,
    spreadExtra: 0.06,
  },
  merdiven: {
    areaPerFloor: 48,
    lobbyArea: 30,
    perM2: { standart: 92, premium: 118 },
    railingPerFloor: 1100,
  },
  isyeri: {
    wallFactor: { ofis: 2.4, magaza: 2.0, kafe: 2.6 },
    highCeilingFactor: 1.35,
  },
  /** Boya sarfiyatı */
  paint: { coverage: 10, coats: 2, waste: 1.1 },
  /** 2 kişilik ekibin günde bitirdiği boyanan alan (m²) */
  crewDaily: 110,
  rounding: 250,
} as const;

export const materialLabels: Record<Material, { title: string; hint: string }> = {
  iscilik: { title: "Sadece işçilik", hint: "Boyayı siz alırsınız" },
  ekonomik: { title: "Ekonomik", hint: "Plastik mat iç cephe" },
  standart: { title: "Standart", hint: "Silinebilir mat / ipek mat" },
  premium: { title: "Premium", hint: "Yüksek silinebilir, leke tutmaz" },
};

export const brandLabels: Record<Brand, { title: string; hint: string }> = {
  filli: { title: "Filli Boya", hint: "Bilinen marka, geniş kartela" },
  permolit: { title: "Permolit", hint: "Daha ekonomik fiyat" },
};

export const conditionLabels: Record<Condition, { title: string; hint: string }> = {
  iyi: { title: "İyi", hint: "Sadece dübel delikleri, küçük izler" },
  orta: { title: "Orta", hint: "Kılcal çatlaklar, küçük kabarmalar" },
  kotu: { title: "Kötü", hint: "Rutubet lekesi, dökülen sıva" },
};

type MaterialBase = { material: Material; condition: Condition; brand: Brand };

export type DaireInput = MaterialBase & {
  kind: "daire";
  area: number;
  ceiling: boolean;
  furnished: boolean;
  darkColor: boolean;
  highCeiling: boolean;
};

export type RoomSize = "kucuk" | "orta" | "buyuk";

export type OdaInput = MaterialBase & {
  kind: "oda";
  mode: "oda" | "vurgu";
  rooms: number;
  walls: number;
  size: RoomSize;
  ceiling: boolean;
  furnished: boolean;
  darkColor: boolean;
};

export type DogramaInput = {
  kind: "dograma";
  brand: Brand;
  doors: number;
  skirting: number;
  finish: "standart" | "lake";
  condition: Condition;
};

export type MutfakInput = {
  kind: "mutfak";
  brand: Brand;
  fronts: number;
  surface: "ahsap" | "membran";
  finish: "standart" | "lake";
  body: boolean;
};

export type CepheInput = {
  kind: "cephe";
  brand: Brand;
  floors: number;
  footprint: number;
  quality: "akrilik" | "silikonlu";
  condition: Condition;
};

export type MerdivenInput = {
  kind: "merdiven";
  brand: Brand;
  floors: number;
  railing: boolean;
  lobby: boolean;
  quality: "standart" | "premium";
  condition: Condition;
};

export type Venue = "ofis" | "magaza" | "kafe";

/** İş yerinde çalışma zamanı: müşterinin isteğine göre iş günlerinde, gece ya da hafta sonu */
export type Schedule = "mesai" | "gece" | "hafta-sonu";

export const scheduleLabels: Record<Schedule, { title: string; hint: string }> = {
  mesai: { title: "İş günleri", hint: "Hafta içi, gündüz" },
  gece: { title: "Gece", hint: "Kapanıştan sonra" },
  "hafta-sonu": { title: "Hafta sonu", hint: "Cumartesi – Pazar" },
};

export type IsyeriInput = MaterialBase & {
  kind: "isyeri";
  venue: Venue;
  area: number;
  ceiling: boolean;
  highCeiling: boolean;
  schedule: Schedule;
  darkColor: boolean;
};

export type JobInput = DaireInput | OdaInput | DogramaInput | MutfakInput | CepheInput | MerdivenInput | IsyeriInput;

export type EstimateLine = { key: "labour" | "material" | "prep" | "extra"; label: string; amount: number };
export type EstimateFact = { label: string; value: string };

export type Estimate = {
  kind: JobKind;
  /** Yuvarlanmamış ham tutar (testler ve oranlar için) */
  raw: number;
  low: number;
  mid: number;
  high: number;
  minimumApplied: boolean;
  lines: EstimateLine[];
  facts: EstimateFact[];
  notes: string[];
  /** WhatsApp ve form için tek satırlık kapsam özeti */
  summary: string;
};

export function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function clamp(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
export function formatTL(n: number): string {
  return `${nf.format(n)} TL`;
}
const m2 = (n: number) => `${nf.format(Math.round(n))} m²`;

export function paintBuckets(litres: number): { size: number; count: number }[] {
  if (litres <= 0) return [];
  const out: { size: number; count: number }[] = [];
  let rest = litres;
  const big = Math.floor(rest / 15);
  if (big > 0) {
    out.push({ size: 15, count: big });
    rest -= big * 15;
  }
  if (rest > 5) {
    // 7,5 L yeterliyse onu, değilse bir 15 L daha
    if (rest <= 7.5) {
      out.push({ size: 7.5, count: 1 });
      rest = 0;
    } else {
      const last = out.find((b) => b.size === 15);
      if (last) last.count += 1;
      else out.push({ size: 15, count: 1 });
      rest = 0;
    }
  }
  if (rest > 0) {
    out.push({ size: 2.5, count: Math.ceil(rest / 2.5) });
  }
  return out;
}

function bucketText(litres: number): string {
  const b = paintBuckets(litres);
  if (!b.length) return "—";
  const parts = b.map((x) => `${x.count}×${String(x.size).replace(".", ",")} L`);
  return `~${Math.ceil(litres)} L (${parts.join(" + ")})`;
}

function crewAndDays(paintedArea: number, slowdown = 1): { crew: number; days: number } {
  const crew = paintedArea < 300 ? 2 : paintedArea < 550 ? 3 : 4;
  const perDay = (PRICING.crewDaily / 2) * crew;
  const days = Math.max(1, Math.ceil((paintedArea / perDay) * slowdown - 0.15));
  return { crew, days };
}

type Build = {
  kind: JobKind;
  labour: number;
  material: number;
  /** Malzeme kaleminde gösterilecek marka */
  brand?: Brand;
  prep: number;
  extra?: { label: string; amount: number };
  spread: number;
  facts: EstimateFact[];
  notes: string[];
  summary: string;
};

function finalize(b: Build): Estimate {
  const raw = b.labour + b.material + b.prep + (b.extra?.amount ?? 0);
  const minimum = PRICING.minimum[b.kind];
  const minimumApplied = raw < minimum;
  const base = Math.max(raw, minimum);
  const step = PRICING.rounding;
  const mid = roundTo(base, step);
  let low = roundTo(base * (1 - b.spread), step);
  const high = roundTo(base * (1 + b.spread), step);
  if (minimumApplied) low = Math.max(low, roundTo(minimum, step));
  if (low > mid) low = mid;

  // Kalemleri ölçekle ki toplamları orta değeri versin
  const scale = raw > 0 ? mid / raw : 1;
  const lines: EstimateLine[] = [];
  if (b.labour > 0) lines.push({ key: "labour", label: "İşçilik (2 kat uygulama)", amount: Math.round(b.labour * scale) });
  if (b.material > 0)
    lines.push({
      key: "material",
      label: `Boya ve sarf malzemesi${b.brand ? ` (${brandLabels[b.brand].title})` : ""}`,
      amount: Math.round(b.material * scale),
    });
  if (b.prep > 0) lines.push({ key: "prep", label: "Koruma, hazırlık ve ek işler", amount: Math.round(b.prep * scale) });
  if (b.extra) lines.push({ key: "extra", label: b.extra.label, amount: Math.round(b.extra.amount * scale) });

  const notes = [...b.notes];
  if (minimumApplied) notes.unshift(`Küçük işlerde minimum iş bedeli ${formatTL(minimum)} uygulanır.`);

  return { kind: b.kind, raw, low, mid, high, minimumApplied, lines, facts: b.facts, notes, summary: b.summary };
}

/** Markanın malzeme çarpanı (bilinmeyen değerde Filli Boya) */
export function brandFactor(brand: Brand | undefined): number {
  return PRICING.brands[brand ?? "filli"] ?? 1;
}

function validBrand(brand: Brand | undefined): Brand {
  return brand && brand in PRICING.brands ? brand : "filli";
}

/** "standart boya (Filli Boya)" ya da "sadece işçilik" */
function materialText(material: Material, brand: Brand | undefined): string {
  if (material === "iscilik") return "sadece işçilik";
  return `${materialLabels[material].title.toLocaleLowerCase("tr-TR")} boya (${brandLabels[validBrand(brand)].title})`;
}

/** Özet satırı için ", Filli Boya" eki */
function brandSuffix(brand: Brand | undefined): string {
  return `, ${brandLabels[validBrand(brand)].title}`;
}

/** Malzeme dahil birim fiyatı işçilik + malzeme olarak ayırır; malzeme markaya göre ölçeklenir */
/**
 * İşçilik ve malzeme payı. `base`: markadan bağımsız (liste) tutar; eşya koruma, koyu renk, tamir ve
 * mesai dışı gibi ek kalemler bunun üzerinden hesaplanır. Marka yalnızca malzeme kalemini değiştirir.
 */
function split(area: number, table: Record<Material, number>, material: Material, brand?: Brand) {
  const labour = area * table.iscilik;
  const total = area * table[material];
  return { labour, material: (total - labour) * brandFactor(brand), base: total };
}

function estimateDaire(i: DaireInput): Estimate {
  const area = clamp(i.area, 15, 600, 85);
  const walls = area * PRICING.wallFactor * (i.highCeiling ? PRICING.highCeilingFactor : 1);
  const ceiling = i.ceiling ? area : 0;
  const w = split(walls, PRICING.wall, i.material, i.brand);
  const c = split(ceiling, PRICING.ceiling, i.material, i.brand);
  const base = w.base + c.base;
  const s = PRICING.surcharges;
  const mult = (i.furnished ? s.furnished : 0) + (i.darkColor ? s.darkColor : 0) + s.condition[i.condition];
  const painted = walls + ceiling;
  const { crew, days } = crewAndDays(painted, i.furnished ? 1.25 : 1);
  const litres = i.material === "iscilik" ? 0 : ((painted * PRICING.paint.coats) / PRICING.paint.coverage) * PRICING.paint.waste;

  const facts: EstimateFact[] = [
    { label: "Net alan", value: m2(area) },
    { label: "Duvar alanı", value: m2(walls) },
  ];
  if (ceiling) facts.push({ label: "Tavan alanı", value: m2(ceiling) });
  if (litres) facts.push({ label: "Boya", value: bucketText(litres) });
  facts.push({ label: "Ekip", value: `${crew} usta` }, { label: "Süre", value: `${days} iş günü` });

  const scope = [
    `${nf.format(area)} m² ${i.furnished ? "eşyalı" : "boş"} daire`,
    i.ceiling ? "duvar + tavan" : "sadece duvarlar",
    materialText(i.material, i.brand),
    i.darkColor ? "renk değişimi" : null,
    i.highCeiling ? "tavan 3 m üstü" : null,
    `duvarlar ${conditionLabels[i.condition].title.toLocaleLowerCase("tr-TR")}`,
  ]
    .filter(Boolean)
    .join(", ");

  return finalize({
    kind: "daire",
    labour: w.labour + c.labour,
    material: w.material + c.material,
    brand: i.material === "iscilik" ? undefined : validBrand(i.brand),
    prep: base * mult,
    spread: PRICING.spread[i.condition],
    facts,
    notes: [],
    summary: scope,
  });
}

function estimateOda(i: OdaInput): Estimate {
  const R = PRICING.room;
  const rooms = clamp(Math.round(i.rooms), 1, 6, 1);
  const wallsCount = clamp(Math.round(i.walls), 1, 4, 1);
  let wallArea: number;
  let ceiling = 0;
  if (i.mode === "vurgu") {
    wallArea = R.accentWall[i.size] * wallsCount;
  } else {
    const floor = R.floor[i.size];
    wallArea = (4 * Math.sqrt(floor) * R.height - R.openings) * rooms;
    ceiling = i.ceiling ? floor * rooms : 0;
  }
  // Vurgu duvarında koyu renk: 3 kat (≈ %50 daha fazla boya ve işçilik)
  const darkFactor = i.darkColor ? (i.mode === "vurgu" ? 0.5 : PRICING.surcharges.darkColor) : 0;
  const w = split(wallArea, PRICING.wall, i.material, i.brand);
  const c = split(ceiling, PRICING.ceiling, i.material, i.brand);
  const base = w.base + c.base;
  const mult = darkFactor + (i.furnished ? PRICING.surcharges.furnished : 0) + PRICING.surcharges.condition[i.condition];
  const painted = wallArea + ceiling;
  const facts: EstimateFact[] =
    i.mode === "vurgu"
      ? [
          { label: "Duvar", value: `${wallsCount} vurgu duvarı` },
          { label: "Alan", value: m2(wallArea) },
          { label: "Kat", value: i.darkColor ? "3 kat (koyu renk)" : "2 kat" },
          { label: "Süre", value: "1 iş günü" },
        ]
      : [
          { label: "Oda", value: `${rooms} oda` },
          { label: "Duvar alanı", value: m2(wallArea) },
          ...(ceiling ? [{ label: "Tavan alanı", value: m2(ceiling) }] : []),
          { label: "Süre", value: `${crewAndDays(painted, i.furnished ? 1.25 : 1).days} iş günü` },
        ];
  const summary =
    i.mode === "vurgu"
      ? `${wallsCount} vurgu duvarı (${sizeLabel(i.size)} oda), ${i.darkColor ? "koyu renk" : "açık/orta ton"}, ${materialText(i.material, i.brand)}`
      : `${rooms} ${sizeLabel(i.size)} oda${i.ceiling ? ", tavan dahil" : ""}, ${i.furnished ? "eşyalı" : "boş"}, ${materialText(i.material, i.brand)}`;
  return finalize({
    kind: "oda",
    labour: w.labour + c.labour,
    material: w.material + c.material,
    brand: i.material === "iscilik" ? undefined : validBrand(i.brand),
    prep: base * mult,
    spread: PRICING.spread[i.condition],
    facts,
    notes: [],
    summary,
  });
}

function sizeLabel(s: RoomSize) {
  return s === "kucuk" ? "küçük" : s === "orta" ? "orta boy" : "büyük";
}

function estimateDograma(i: DogramaInput): Estimate {
  const doors = clamp(Math.round(i.doors), 0, 40, 6);
  const skirting = clamp(Math.round(i.skirting), 0, 400, 0);
  const D = PRICING.dograma;
  const doorTotal = doors * D.door[i.finish];
  const skirtTotal = skirting * D.skirting[i.finish];
  const total = doorTotal + skirtTotal;
  // Yaklaşık oranlar: işçilik %70, malzeme %30
  const labour = total * 0.7;
  const material = total * 0.3 * brandFactor(i.brand);
  const prep = total * PRICING.surcharges.condition[i.condition] * 1.1;
  const days = Math.max(1, Math.ceil(doors / 5 + skirting / 80));
  return finalize({
    kind: "dograma",
    labour,
    material,
    brand: validBrand(i.brand),
    prep,
    spread: PRICING.spread[i.condition],
    facts: [
      { label: "Kapı + kasa", value: `${doors} adet` },
      ...(skirting ? [{ label: "Süpürgelik", value: `${skirting} metre` }] : []),
      { label: "Bitiş", value: i.finish === "lake" ? "Lake (pürüzsüz)" : "Standart (su bazlı)" },
      { label: "Süre", value: `${days} iş günü` },
    ],
    notes: [],
    summary: `${doors} kapı + kasa${skirting ? `, ${skirting} m süpürgelik` : ""}, ${i.finish === "lake" ? "lake bitiş" : "standart bitiş"}${brandSuffix(i.brand)}`,
  });
}

function estimateMutfak(i: MutfakInput): Estimate {
  const fronts = clamp(Math.round(i.fronts), 4, 60, 18);
  const M = PRICING.mutfak;
  const base = fronts * M.front[i.finish];
  const extra = base * ((i.surface === "membran" ? M.membrane : 0) + (i.body ? M.body : 0));
  const days = Math.max(2, Math.ceil(fronts / 10) + 1);
  return finalize({
    kind: "mutfak",
    labour: base * 0.65,
    material: base * 0.35 * brandFactor(i.brand),
    brand: validBrand(i.brand),
    prep: extra,
    spread: 0.12,
    facts: [
      { label: "Kapak / çekmece", value: `${fronts} adet` },
      { label: "Yüzey", value: i.surface === "membran" ? "Membran / laminat" : "Ahşap / MDF lake" },
      { label: "Bitiş", value: i.finish === "lake" ? "Lake (sprey)" : "Standart (rulo)" },
      { label: "Süre", value: `${days} iş günü (kuruma dahil)` },
    ],
    notes: i.surface === "membran" ? ["Membran yüzeylerde yapışma astarı uygulanır."] : [],
    summary: `${fronts} kapaklı mutfak dolabı, ${i.surface === "membran" ? "membran" : "ahşap/MDF"} yüzey, ${i.finish === "lake" ? "lake" : "standart"} bitiş${i.body ? ", gövde yanları dahil" : ""}${brandSuffix(i.brand)}`,
  });
}

function estimateCephe(i: CepheInput): Estimate {
  const C = PRICING.cephe;
  const floors = clamp(Math.round(i.floors), 1, 20, 5);
  const footprint = clamp(i.footprint, 40, 1500, 120);
  const area = 4 * Math.sqrt(footprint) * C.perimeterFactor * floors * C.floorHeight;
  const total = area * C.perM2[i.quality];
  const prep = total * PRICING.surcharges.condition[i.condition] * 1.25;
  const weeks = Math.max(1, Math.round(area / 450));
  return finalize({
    kind: "cephe",
    labour: total * 0.55,
    material: total * 0.3 * brandFactor(i.brand),
    brand: validBrand(i.brand),
    prep,
    extra: { label: "İskele kurulum ve söküm", amount: total * 0.15 },
    spread: PRICING.spread[i.condition] + C.spreadExtra,
    facts: [
      { label: "Kat sayısı", value: `${floors} kat` },
      { label: "Cephe alanı", value: `~${m2(area)}` },
      { label: "Boya", value: i.quality === "silikonlu" ? "Silikonlu dış cephe" : "Akrilik dış cephe" },
      { label: "Süre", value: `~${weeks} hafta (hava koşuluna bağlı)` },
    ],
    notes: ["Dış cephede kesin fiyat, iskele ve çatlak tespiti için keşifte belirlenir."],
    summary: `${floors} katlı bina dış cephe (~${nf.format(Math.round(area))} m²), ${i.quality === "silikonlu" ? "silikonlu" : "akrilik"} boya${brandSuffix(i.brand)}, cephe durumu ${conditionLabels[i.condition].title.toLocaleLowerCase("tr-TR")}`,
  });
}

function estimateMerdiven(i: MerdivenInput): Estimate {
  const M = PRICING.merdiven;
  const floors = clamp(Math.round(i.floors), 1, 30, 5);
  const area = floors * M.areaPerFloor + (i.lobby ? M.lobbyArea : 0);
  const total = area * M.perM2[i.quality];
  const railing = i.railing ? floors * M.railingPerFloor : 0;
  const { crew, days } = crewAndDays(area, 1.2);
  return finalize({
    kind: "merdiven",
    labour: total * 0.6,
    material: total * 0.4 * brandFactor(i.brand),
    brand: validBrand(i.brand),
    prep: total * PRICING.surcharges.condition[i.condition],
    extra: railing ? { label: "Korkuluk (zımpara + antipas + boya)", amount: railing } : undefined,
    spread: PRICING.spread[i.condition],
    facts: [
      { label: "Kat", value: `${floors} kat merdiven` },
      { label: "Alan", value: `~${m2(area)}` },
      { label: "Ekip", value: `${crew} usta` },
      { label: "Süre", value: `${days} iş günü` },
    ],
    notes: ["Apartman yönetimine faturalı hizmet verilir; KDV ayrıca eklenir."],
    summary: `${floors} katlı apartman merdiveni${i.lobby ? " + giriş holü" : ""}${i.railing ? " + korkuluklar" : ""}, ${i.quality === "premium" ? "premium" : "silinebilir"} boya${brandSuffix(i.brand)}`,
  });
}

const venueLabel: Record<Venue, string> = { ofis: "ofis", magaza: "mağaza / dükkan", kafe: "kafe / restoran" };

function estimateIsyeri(i: IsyeriInput): Estimate {
  const area = clamp(i.area, 20, 5000, 150);
  const I = PRICING.isyeri;
  const walls = area * I.wallFactor[i.venue] * (i.highCeiling ? I.highCeilingFactor : 1);
  const ceiling = i.ceiling ? area : 0;
  const w = split(walls, PRICING.wall, i.material, i.brand);
  const c = split(ceiling, PRICING.ceiling, i.material, i.brand);
  const base = w.base + c.base;
  const s = PRICING.surcharges;
  const prep = base * ((i.darkColor ? s.darkColor : 0) + s.condition[i.condition]);
  const schedule: Schedule = i.schedule in scheduleLabels ? i.schedule : "mesai";
  const offHours = schedule !== "mesai" ? base * s.offHours : 0;
  const painted = walls + ceiling;
  const { crew, days } = crewAndDays(painted);
  // Süre, çalışma zamanıyla birlikte açıkça yazılır ("vardiya" gibi kapalı ifade yok)
  const duration =
    schedule === "gece"
      ? `${days} gece`
      : schedule === "hafta-sonu"
        ? `${days} gün (${Math.ceil(days / 2)} hafta sonu)`
        : `${days} iş günü`;
  const when =
    schedule === "gece" ? "Gece, kapanıştan sonra" : schedule === "hafta-sonu" ? "Hafta sonları" : "Hafta içi, gündüz";
  return finalize({
    kind: "isyeri",
    labour: w.labour + c.labour,
    material: w.material + c.material,
    brand: i.material === "iscilik" ? undefined : validBrand(i.brand),
    prep,
    extra: offHours
      ? { label: schedule === "gece" ? "Gece çalışması farkı" : "Hafta sonu çalışması farkı", amount: offHours }
      : undefined,
    spread: PRICING.spread[i.condition],
    facts: [
      { label: "Kullanım alanı", value: m2(area) },
      { label: "Duvar alanı", value: m2(walls) },
      ...(ceiling ? [{ label: "Tavan alanı", value: m2(ceiling) }] : []),
      { label: "Ekip", value: `${crew} usta` },
      { label: "Süre", value: duration },
      { label: "Çalışma zamanı", value: when },
    ],
    notes: [
      "İş, isteğinize göre iş günlerinde ya da gece veya hafta sonu çalışmasıyla tamamlanır.",
      "Faturalı ve sözleşmeli hizmet: fiyatlara KDV ayrıca eklenir.",
    ],
    summary: `${nf.format(area)} m² ${venueLabel[i.venue]}${i.ceiling ? ", tavan dahil" : ""}${i.highCeiling ? ", yüksek tavan" : ""}, ${
      schedule === "gece" ? "gece çalışması" : schedule === "hafta-sonu" ? "hafta sonu çalışması" : "iş günlerinde çalışma"
    }, ${materialText(i.material, i.brand)}`,
  });
}

export function estimate(input: JobInput): Estimate {
  switch (input.kind) {
    case "daire":
      return estimateDaire(input);
    case "oda":
      return estimateOda(input);
    case "dograma":
      return estimateDograma(input);
    case "mutfak":
      return estimateMutfak(input);
    case "cephe":
      return estimateCephe(input);
    case "merdiven":
      return estimateMerdiven(input);
    case "isyeri":
      return estimateIsyeri(input);
  }
}

export const homePresets = [
  { label: "1+1", area: 60 },
  { label: "2+1", area: 85 },
  { label: "3+1", area: 115 },
  { label: "4+1", area: 150 },
  { label: "5+1", area: 190 },
] as const;

export function defaultInput(kind: JobKind): JobInput {
  switch (kind) {
    case "daire":
      return {
        kind,
        area: 85,
        ceiling: true,
        furnished: true,
        darkColor: false,
        highCeiling: false,
        material: "standart",
        brand: "filli",
        condition: "iyi",
      };
    case "oda":
      return {
        kind,
        mode: "oda",
        rooms: 1,
        walls: 1,
        size: "orta",
        ceiling: true,
        furnished: true,
        darkColor: false,
        material: "standart",
        brand: "filli",
        condition: "iyi",
      };
    case "dograma":
      return { kind, doors: 6, skirting: 0, finish: "standart", condition: "orta", brand: "filli" };
    case "mutfak":
      return { kind, fronts: 18, surface: "ahsap", finish: "lake", body: false, brand: "filli" };
    case "cephe":
      return { kind, floors: 5, footprint: 120, quality: "silikonlu", condition: "orta", brand: "filli" };
    case "merdiven":
      return { kind, floors: 5, railing: true, lobby: true, quality: "standart", condition: "orta", brand: "filli" };
    case "isyeri":
      return {
        kind,
        venue: "ofis",
        area: 150,
        ceiling: false,
        highCeiling: false,
        schedule: "gece",
        darkColor: false,
        material: "standart",
        brand: "filli",
        condition: "iyi",
      };
  }
}
