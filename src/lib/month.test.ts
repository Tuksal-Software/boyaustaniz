import { describe, expect, it } from "vitest";
import { istanbulMonthIso, labelFromIso, monthLabel } from "./month";

describe("ay etiketi", () => {
  it("Türkçe ay adı ve yıl", () => {
    expect(monthLabel(2026, 11)).toBe("Aralık 2026");
    expect(monthLabel(2027, 0)).toBe("Ocak 2027");
    expect(labelFromIso("2027-02")).toBe("Şubat 2027");
  });

  it("geçersiz değerde null", () => {
    expect(labelFromIso(undefined)).toBeNull();
    expect(labelFromIso("2026-13")).toBeNull();
    expect(labelFromIso("aralık")).toBeNull();
  });

  it("ay, İstanbul saatine göre döner (UTC 31 Aralık 22:00 → Ocak)", () => {
    expect(istanbulMonthIso(new Date("2026-12-31T22:00:00Z"))).toBe("2027-01");
    expect(istanbulMonthIso(new Date("2026-12-31T20:00:00Z"))).toBe("2026-12");
    expect(labelFromIso(istanbulMonthIso(new Date("2027-03-15T12:00:00Z")))).toBe("Mart 2027");
  });
});
