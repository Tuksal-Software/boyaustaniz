import { describe, expect, it } from "vitest";
import { mahalleHref, placeParams, resolvePlace, siblingMahalle } from "./places";
import { getDistrict } from "@/content/districts";

describe("yer çözümleme", () => {
  it("ilçe adresini çözer", () => {
    const p = resolvePlace("kadikoy-boyaci");
    expect(p?.type).toBe("ilce");
    expect(p?.district.name).toBe("Kadıköy");
  });

  it("mahalle adresini çözer", () => {
    const p = resolvePlace("kadikoy-caferaga-boyaci");
    expect(p?.type).toBe("mahalle");
    if (p?.type === "mahalle") expect(p.mahalle).toBe("Caferağa");
  });

  it("bilinmeyen adresler undefined döner", () => {
    expect(resolvePlace("kadikoy")).toBeUndefined();
    expect(resolvePlace("olmayan-boyaci")).toBeUndefined();
    expect(resolvePlace("kadikoy-olmayan-mahalle-boyaci")).toBeUndefined();
  });

  it("tüm parametreler geri çözülebilir", () => {
    const params = placeParams();
    expect(params.length).toBeGreaterThan(900);
    for (const { yer } of params) expect(resolvePlace(yer), yer).toBeDefined();
    expect(new Set(params.map((p) => p.yer)).size).toBe(params.length);
  });

  it("mahalle bağlantısı Türkçe karakter içermez", () => {
    expect(mahalleHref("kadikoy", "Caferağa")).toBe("/kadikoy-caferaga-boyaci");
  });

  it("komşu mahalle listesi kendisini içermez", () => {
    const d = getDistrict("kadikoy")!;
    const s = siblingMahalle(d, "Caferağa", 6);
    expect(s).toHaveLength(6);
    expect(s).not.toContain("Caferağa");
  });
});
