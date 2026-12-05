import { describe, expect, it } from "vitest";
import { decodeState, encodeState, inputForService, whatsappSummary } from "./calculator-state";
import { estimate } from "./pricing";

describe("inputForService", () => {
  it("daire / ev boyama eşyalı varsayar (boş seçeneği hesaplayıcıda açılıp kapanır)", () => {
    expect(inputForService("daire-boyama")).toMatchObject({ kind: "daire", furnished: true });
  });

  it("mağaza için yüksek tavan, kafe için kafe mekanını seçer", () => {
    expect(inputForService("magaza-dukkan-boyama")).toMatchObject({ kind: "isyeri", venue: "magaza", highCeiling: true });
    expect(inputForService("kafe-restoran-boyama")).toMatchObject({ kind: "isyeri", venue: "kafe" });
  });
});

describe("URL durumu", () => {
  it("iş yeri çalışma zamanı URL'de taşınır; eski offHours bağlantıları da açılır", () => {
    const input = { ...inputForService("ofis-boyama"), schedule: "hafta-sonu" as const };
    const back = decodeState(new URLSearchParams(encodeState("ofis-boyama", input)));
    expect(back.input).toMatchObject({ kind: "isyeri", schedule: "hafta-sonu" });
    expect(decodeState(new URLSearchParams("hizmet=ofis-boyama&offHours=0")).input).toMatchObject({ schedule: "mesai" });
    expect(decodeState(new URLSearchParams("hizmet=ofis-boyama&offHours=1")).input).toMatchObject({ schedule: "gece" });
  });

  it("encode → decode aynı girdiyi geri verir", () => {
    const input = { ...inputForService("daire-boyama"), area: 115, darkColor: true, condition: "orta" as const, furnished: false };
    const qs = encodeState("daire-boyama", input, "kadikoy");
    const back = decodeState(new URLSearchParams(qs));
    expect(back.service).toBe("daire-boyama");
    expect(back.input).toEqual(input);
    expect(back.district).toBe("kadikoy");
  });

  it("bilinmeyen hizmet ve geçersiz değerleri yok sayar", () => {
    const back = decodeState(new URLSearchParams("hizmet=uzay-boyama&area=abc&material=altin&furnished=evet"));
    expect(back.service).toBeUndefined();
    const back2 = decodeState(new URLSearchParams("hizmet=daire-boyama&area=abc&material=altin&ceiling=0"));
    expect(back2.service).toBe("daire-boyama");
    expect(back2.input).toMatchObject({ kind: "daire", area: 85, material: "standart", ceiling: false });
  });

  it("eski eşyalı/boş daire bağlantıları birleşik daire hizmetine eşyalı/boş olarak açılır", () => {
    const bos = decodeState(new URLSearchParams("hizmet=bos-daire-boyama&area=60"));
    expect(bos.service).toBe("daire-boyama");
    expect(bos.input).toMatchObject({ kind: "daire", furnished: false, area: 60 });
    const esyali = decodeState(new URLSearchParams("hizmet=esyali-daire-boyama"));
    expect(esyali.service).toBe("daire-boyama");
    expect(esyali.input).toMatchObject({ kind: "daire", furnished: true });
    // açık furnished parametresi eski slug'ın varsayılanını ezer
    expect(decodeState(new URLSearchParams("hizmet=esyali-daire-boyama&furnished=0")).input).toMatchObject({ furnished: false });
    // Hizmet sayfası: adreste hizmet yoksa sayfanın hizmetine göre okunur (eski boş daire yönlendirmesi)
    const page = decodeState(new URLSearchParams("furnished=0"), "daire-boyama");
    expect(page.service).toBe("daire-boyama");
    expect(page.input).toMatchObject({ kind: "daire", furnished: false });
    // fallback yoksa (fiyat-hesapla) adreste hizmet olmadan okunmaz
    expect(decodeState(new URLSearchParams("furnished=0")).service).toBeUndefined();
  });

  it("oda=2+1 kısayolunu alan ön ayarına çevirir", () => {
    const back = decodeState(new URLSearchParams("oda=3%2B1"));
    expect(back.service).toBe("daire-boyama");
    expect(back.input).toMatchObject({ kind: "daire", area: 115 });
  });

  it("bilinmeyen ilçe slug'ını yok sayar", () => {
    expect(decodeState(new URLSearchParams("ilce=atlantis")).district).toBeUndefined();
  });
});

describe("whatsappSummary", () => {
  it("kapsamı, fiyat aralığını ve ilçeyi içerir", () => {
    const input = inputForService("daire-boyama");
    const text = whatsappSummary("daire-boyama", estimate(input), "Kadıköy");
    expect(text).toMatch(/Daire \/ Ev Boyama/);
    expect(text).toMatch(/eşyalı daire/);
    expect(text).toMatch(/TL/);
    expect(text).toMatch(/İlçe: Kadıköy/);
  });
});
