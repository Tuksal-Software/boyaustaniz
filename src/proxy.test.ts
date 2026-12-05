import { describe, expect, it } from "vitest";
import { isKnownPath } from "./proxy";

describe("proxy adres denetimi", () => {
  it("geçerli adresleri tanır", () => {
    for (const p of ["/", "/hizmetler", "/fiyat-hesapla", "/kadikoy-boyaci", "/kadikoy-caferaga-boyaci", "/ev-boyama", "/ev-boyama/daire-boyama", "/is-yeri-boyama/ofis-boyama"]) {
      expect(isKnownPath(p), p).toBe(true);
    }
  });
  it("geçersiz adresleri reddeder", () => {
    for (const p of ["/olmayan-sayfa", "/kadikoy-olmayan-boyaci", "/ev-boyama/ofis-boyama", "/ev-boyama/xyz", "/ev-boyama/esyali-daire-boyama", "/kadikoy"]) {
      expect(isKnownPath(p), p).toBe(false);
    }
  });
});
