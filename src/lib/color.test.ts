import { describe, expect, it } from "vitest";
import { contrastRatio, textOn } from "./color";

describe("renk yardımcıları", () => {
  it("siyah/beyaz kontrastı 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });

  it("marka renk çiftleri WCAG AA (4.5:1) sağlar", () => {
    expect(contrastRatio("#1F3FD1", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(contrastRatio("#FFC93C", "#0F1B3D")).toBeGreaterThan(4.5);
    expect(contrastRatio("#F7F5F0", "#555F7C")).toBeGreaterThan(4.5);
    expect(contrastRatio("#25D366", "#0F1B3D")).toBeGreaterThan(4.5);
  });

  it("açık zeminde koyu, koyu zeminde açık metin seçer", () => {
    expect(textOn("#F3F0E7")).toBe("#0F1B3D");
    expect(textOn("#2F4858")).toBe("#FFFFFF");
  });
});
