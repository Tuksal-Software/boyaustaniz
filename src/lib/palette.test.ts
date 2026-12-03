import { describe, expect, it } from "vitest";
import { isPaletteSetId, normalizeSearch, searchPalette, type PaletteData } from "./palette";

const data: PaletteData = {
  id: "ral-klasik",
  families: [
    { name: "Beyaz ve siyah", colors: [["RAL 9010 Saf beyaz", "F7F9EF"], ["RAL 9001 Krem beyaz", "E9E0D2"], ["RAL 9005 Simsiyah", "0A0A0D"]] },
    { name: "Mavi", colors: [["RAL 5014 Güvercin mavisi", "6C7C98"]] },
  ],
};

describe("normalizeSearch", () => {
  it("Türkçe karakterleri ve büyük harfleri sadeleştirir", () => {
    expect(normalizeSearch("GÜVERCİN Işık Çağrı")).toBe("guvercin isik cagri");
  });
});

describe("searchPalette", () => {
  it("RAL kodu, ad ve hex ile bulur", () => {
    expect(searchPalette(data, "9010").items.map((c) => c.name)).toEqual(["RAL 9010 Saf beyaz"]);
    expect(searchPalette(data, "ral 5014").items[0].hex).toBe("6C7C98");
    expect(searchPalette(data, "guvercin").items[0].family).toBe("Mavi");
    expect(searchPalette(data, "#e9e0").items[0].name).toBe("RAL 9001 Krem beyaz");
    expect(searchPalette(data, "beyaz").total).toBe(2);
  });
  it("tek karakterlik aramada sonuç döndürmez, sınırı uygular", () => {
    expect(searchPalette(data, "9").total).toBe(0);
    const r = searchPalette(data, "ral", 2);
    expect(r.items).toHaveLength(2);
    expect(r.total).toBe(4);
    expect(r.items[0].set).toBe("ral-klasik");
  });
});

describe("isPaletteSetId", () => {
  it("yalnızca bilinen kartelaları kabul eder", () => {
    expect(isPaletteSetId("ral-klasik", ["filli-ic", "ral-klasik"])).toBe(true);
    expect(isPaletteSetId("../../etc", ["filli-ic", "ral-klasik"])).toBe(false);
  });
});
