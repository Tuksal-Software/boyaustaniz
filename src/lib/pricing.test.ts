import { describe, expect, it } from "vitest";
import {
  PRICING,
  estimate,
  defaultInput,
  paintBuckets,
  roundTo,
  type DaireInput,
  type JobInput,
} from "./pricing";
import type { JobKind } from "@/content/catalog";

const daire = (over: Partial<DaireInput> = {}): DaireInput => ({
  ...(defaultInput("daire") as DaireInput),
  ...over,
});

describe("roundTo", () => {
  it("en yakın adıma yuvarlar", () => {
    expect(roundTo(23_412, 250)).toBe(23_500);
    expect(roundTo(23_374, 250)).toBe(23_250);
  });
});

describe("daire hesabı", () => {
  it("2+1 (85 m²), malzeme dahil standart, tavan dahil: duvar = taban × 2,7", () => {
    const r = estimate(daire({ area: 85, material: "standart", ceiling: true, furnished: false }));
    const walls = 85 * PRICING.wallFactor;
    const expected = walls * PRICING.wall.standart + 85 * PRICING.ceiling.standart;
    expect(r.mid).toBe(roundTo(expected, 250));
    expect(r.low).toBeLessThan(r.mid);
    expect(r.high).toBeGreaterThan(r.mid);
    expect(r.facts.find((f) => f.label === "Duvar alanı")?.value).toBe("230 m²");
  });

  it("eşyalı ev koruma işçiliği nedeniyle yüzde 18 artar", () => {
    const empty = estimate(daire({ area: 100, furnished: false }));
    const furnished = estimate(daire({ area: 100, furnished: true }));
    const ratio = furnished.raw / empty.raw;
    expect(ratio).toBeCloseTo(1 + PRICING.surcharges.furnished, 5);
  });

  it("sadece işçilik seçilince malzeme kalemi çıkmaz", () => {
    const r = estimate(daire({ material: "iscilik" }));
    expect(r.lines.some((l) => l.key === "material")).toBe(false);
    expect(r.lines.some((l) => l.key === "labour")).toBe(true);
  });

  it("kalem toplamı orta değere eşittir (yuvarlama payı içinde)", () => {
    const r = estimate(daire({ area: 120, furnished: true, condition: "orta", darkColor: true }));
    const sum = r.lines.reduce((s, l) => s + l.amount, 0);
    expect(Math.abs(sum - r.mid)).toBeLessThanOrEqual(250);
  });

  it("kötü duvar durumunda aralık genişler", () => {
    const good = estimate(daire({ condition: "iyi" }));
    const bad = estimate(daire({ condition: "kotu" }));
    expect((bad.high - bad.low) / bad.mid).toBeGreaterThan((good.high - good.low) / good.mid);
  });

  it("çok küçük işte minimum iş bedeli uygulanır", () => {
    const r = estimate(daire({ area: 10, material: "iscilik", ceiling: false }));
    expect(r.minimumApplied).toBe(true);
    expect(r.low).toBeGreaterThanOrEqual(PRICING.minimum.daire);
  });

  it("geçersiz alan değerlerini güvenli aralığa çeker", () => {
    expect(estimate(daire({ area: Number.NaN })).mid).toBeGreaterThan(0);
    expect(estimate(daire({ area: -50 })).mid).toBeGreaterThan(0);
    const huge = estimate(daire({ area: 99_999 }));
    expect(huge.facts.find((f) => f.label === "Net alan")?.value).toBe("600 m²");
  });

  it("yüksek tavan duvar alanını 1,2 ile çarpar", () => {
    const normal = estimate(daire({ area: 100, highCeiling: false, ceiling: false }));
    const high = estimate(daire({ area: 100, highCeiling: true, ceiling: false }));
    expect(high.raw / normal.raw).toBeCloseTo(PRICING.highCeilingFactor, 5);
  });

  it("süre ve ekip bilgisini verir", () => {
    const r = estimate(daire({ area: 85, furnished: true }));
    expect(r.facts.find((f) => f.label === "Ekip")?.value).toMatch(/usta/);
    expect(r.facts.find((f) => f.label === "Süre")?.value).toMatch(/iş günü/);
  });
});

describe("tüm iş tipleri", () => {
  const kinds: JobKind[] = ["daire", "oda", "dograma", "mutfak", "cephe", "merdiven", "isyeri"];
  it.each(kinds)("%s için tutarlı bir aralık üretir", (kind) => {
    const r = estimate(defaultInput(kind));
    expect(r.low).toBeGreaterThan(0);
    expect(r.low).toBeLessThanOrEqual(r.mid);
    expect(r.mid).toBeLessThanOrEqual(r.high);
    expect(r.low % 250).toBe(0);
    expect(r.high % 250).toBe(0);
    expect(r.summary.length).toBeGreaterThan(5);
    expect(r.lines.length).toBeGreaterThan(0);
  });

  it("vurgu duvarında koyu renk üç kat uygulanır (daha pahalı)", () => {
    const base = defaultInput("oda") as Extract<JobInput, { kind: "oda" }>;
    const light = estimate({ ...base, mode: "vurgu", walls: 2, darkColor: false });
    const dark = estimate({ ...base, mode: "vurgu", walls: 2, darkColor: true });
    expect(dark.raw).toBeGreaterThan(light.raw);
  });

  it("iş yerinde gece / hafta sonu çalışma ek bedel getirir ve KDV notu düşer", () => {
    const base = defaultInput("isyeri") as Extract<JobInput, { kind: "isyeri" }>;
    const day = estimate({ ...base, schedule: "mesai" });
    const night = estimate({ ...base, schedule: "gece" });
    const weekend = estimate({ ...base, schedule: "hafta-sonu" });
    expect(night.raw / day.raw).toBeCloseTo(1 + PRICING.surcharges.offHours, 5);
    expect(weekend.raw).toBeCloseTo(night.raw, 5);
    expect(night.notes.join(" ")).toMatch(/KDV/);
  });

  it("iş yeri süresi 'vardiya' gibi kapalı bir ifade değil, çalışma zamanıyla açık yazılır", () => {
    const base = defaultInput("isyeri") as Extract<JobInput, { kind: "isyeri" }>;
    const fact = (e: ReturnType<typeof estimate>, label: string) => e.facts.find((f) => f.label === label)?.value ?? "";
    for (const schedule of ["mesai", "gece", "hafta-sonu"] as const) {
      const e = estimate({ ...base, schedule });
      expect(JSON.stringify(e)).not.toMatch(/vardiya/i);
      expect(e.notes.join(" ")).toMatch(/iş günlerinde ya da gece veya hafta sonu/);
    }
    expect(fact(estimate({ ...base, schedule: "mesai" }), "Süre")).toMatch(/^\d+ iş günü$/);
    expect(fact(estimate({ ...base, schedule: "gece" }), "Süre")).toMatch(/^\d+ gece$/);
    expect(fact(estimate({ ...base, schedule: "hafta-sonu" }), "Süre")).toMatch(/^\d+ gün \(\d+ hafta sonu\)$/);
    expect(fact(estimate({ ...base, schedule: "hafta-sonu" }), "Çalışma zamanı")).toBe("Hafta sonları");
  });

  it("dış cephe kat sayısıyla ölçeklenir", () => {
    const base = defaultInput("cephe") as Extract<JobInput, { kind: "cephe" }>;
    const a = estimate({ ...base, floors: 4 });
    const b = estimate({ ...base, floors: 8 });
    expect(b.raw / a.raw).toBeCloseTo(2, 5);
  });

  it("mutfakta membran yüzey yapışma astarı nedeniyle pahalıdır", () => {
    const base = defaultInput("mutfak") as Extract<JobInput, { kind: "mutfak" }>;
    const wood = estimate({ ...base, surface: "ahsap" });
    const membrane = estimate({ ...base, surface: "membran" });
    expect(membrane.raw).toBeGreaterThan(wood.raw);
  });
});

describe("boya markası", () => {
  const kinds: JobKind[] = ["daire", "oda", "dograma", "mutfak", "cephe", "merdiven", "isyeri"];

  it("her iş tipinde Permolit, Filli Boya'dan daha ekonomik; fark yalnızca malzemede", () => {
    for (const kind of kinds) {
      const base = defaultInput(kind);
      const filli = estimate({ ...base, brand: "filli" } as JobInput);
      const permolit = estimate({ ...base, brand: "permolit" } as JobInput);
      expect(permolit.raw, kind).toBeLessThan(filli.raw);
      // fark "bir miktar": %3 ile %15 arası
      const diff = 1 - permolit.raw / filli.raw;
      expect(diff, kind).toBeGreaterThan(0.03);
      expect(diff, kind).toBeLessThan(0.15);
      expect(filli.summary).toContain("Filli Boya");
      expect(permolit.summary).toContain("Permolit");
      expect(filli.lines.find((l) => l.key === "material")?.label).toContain("Filli Boya");
    }
  });

  it("marka yalnızca malzemeyi değiştirir: koruma/hazırlık ve gece-hafta sonu farkı aynı kalır", () => {
    const cases: JobInput[] = [
      { ...(defaultInput("daire") as JobInput & { kind: "daire" }), furnished: true, darkColor: true },
      { ...(defaultInput("oda") as JobInput & { kind: "oda" }), furnished: true },
      { ...(defaultInput("isyeri") as JobInput & { kind: "isyeri" }), schedule: "gece", darkColor: true },
    ];
    // Kalemler toplamı yuvarlanmış ortaya ölçeklenir; ölçek oranlarda sadeleşir: işçiliğe oranla karşılaştır
    const ratio = (e: ReturnType<typeof estimate>, key: string) =>
      (e.lines.find((l) => l.key === key)?.amount ?? 0) / e.lines.find((l) => l.key === "labour")!.amount;
    for (const c of cases) {
      const filli = estimate({ ...c, brand: "filli" } as JobInput);
      const permolit = estimate({ ...c, brand: "permolit" } as JobInput);
      expect(ratio(filli, "prep"), c.kind).toBeGreaterThan(0);
      expect(Math.abs(ratio(filli, "prep") - ratio(permolit, "prep")), c.kind).toBeLessThan(0.002);
      expect(Math.abs(ratio(filli, "extra") - ratio(permolit, "extra")), c.kind).toBeLessThan(0.002);
      expect(ratio(permolit, "material"), c.kind).toBeLessThan(ratio(filli, "material"));
    }
  });

  it("sadece işçilikte marka fiyatı değiştirmez ve özette görünmez", () => {
    const a = estimate(daire({ material: "iscilik", brand: "filli" }));
    const b = estimate(daire({ material: "iscilik", brand: "permolit" }));
    expect(a.raw).toBe(b.raw);
    expect(a.summary).not.toMatch(/Filli|Permolit/);
  });

  it("varsayılan marka Filli Boya", () => {
    for (const kind of kinds) expect((defaultInput(kind) as { brand: string }).brand).toBe("filli");
  });
});

describe("paintBuckets", () => {
  it("litre ihtiyacını 15 / 7,5 / 2,5 L kovalara böler ve eksik bırakmaz", () => {
    const b = paintBuckets(52);
    const total = b.reduce((s, x) => s + x.size * x.count, 0);
    expect(total).toBeGreaterThanOrEqual(52);
    expect(total - 52).toBeLessThan(2.5);
  });

  it("sıfır için boş döner", () => {
    expect(paintBuckets(0)).toEqual([]);
  });
});
