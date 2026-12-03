import { describe, expect, it } from "vitest";
import { decodeState, encodeState, inputForService, whatsappSummary } from "./calculator-state";
import { estimate } from "./pricing";

describe("inputForService", () => {
  it("eşyalı daire için eşyalı, boş daire için boş varsayar", () => {
    expect(inputForService("esyali-daire-boyama")).toMatchObject({ kind: "daire", furnished: true });
    expect(inputForService("bos-daire-boyama")).toMatchObject({ kind: "daire", furnished: false });
  });

  it("mağaza için yüksek tavan, kafe için kafe mekanını seçer", () => {
    expect(inputForService("magaza-dukkan-boyama")).toMatchObject({ kind: "isyeri", venue: "magaza", highCeiling: true });
    expect(inputForService("kafe-restoran-boyama")).toMatchObject({ kind: "isyeri", venue: "kafe" });
  });
});

describe("URL durumu", () => {
  it("encode → decode aynı girdiyi geri verir", () => {
    const input = { ...inputForService("esyali-daire-boyama"), area: 115, darkColor: true, condition: "orta" as const };
    const qs = encodeState("esyali-daire-boyama", input, "kadikoy");
    const back = decodeState(new URLSearchParams(qs));
    expect(back.service).toBe("esyali-daire-boyama");
    expect(back.input).toEqual(input);
    expect(back.district).toBe("kadikoy");
  });

  it("bilinmeyen hizmet ve geçersiz değerleri yok sayar", () => {
    const back = decodeState(new URLSearchParams("hizmet=uzay-boyama&area=abc&material=altin&furnished=evet"));
    expect(back.service).toBeUndefined();
    const back2 = decodeState(new URLSearchParams("hizmet=bos-daire-boyama&area=abc&material=altin&ceiling=0"));
    expect(back2.service).toBe("bos-daire-boyama");
    expect(back2.input).toMatchObject({ kind: "daire", area: 85, material: "standart", ceiling: false });
  });

  it("oda=2+1 kısayolunu alan ön ayarına çevirir", () => {
    const back = decodeState(new URLSearchParams("oda=3%2B1"));
    expect(back.service).toBe("esyali-daire-boyama");
    expect(back.input).toMatchObject({ kind: "daire", area: 115 });
  });

  it("bilinmeyen ilçe slug'ını yok sayar", () => {
    expect(decodeState(new URLSearchParams("ilce=atlantis")).district).toBeUndefined();
  });
});

describe("whatsappSummary", () => {
  it("kapsamı, fiyat aralığını ve ilçeyi içerir", () => {
    const input = inputForService("esyali-daire-boyama");
    const text = whatsappSummary("esyali-daire-boyama", estimate(input), "Kadıköy");
    expect(text).toMatch(/Eşyalı Daire Boyama/);
    expect(text).toMatch(/TL/);
    expect(text).toMatch(/İlçe: Kadıköy/);
  });
});
