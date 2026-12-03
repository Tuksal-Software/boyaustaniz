import { describe, expect, it } from "vitest";
import { districts } from "./districts";
import { districtNames, getDistrictNameFromPath } from "./district-names";
import { SERVICE_SLUGS } from "./catalog";
import { slugify } from "@/lib/slug";

describe("ilçe içerikleri", () => {
  it("39 ilçenin tamamı var ve isim listesiyle birebir eşleşiyor", () => {
    expect(districts).toHaveLength(39);
    const names = new Map(districtNames.map((d) => [d.slug, d]));
    for (const d of districts) {
      const n = names.get(d.slug);
      expect(n, d.slug).toBeDefined();
      expect(d.name).toBe(n!.name);
      expect(d.side).toBe(n!.side);
    }
  });

  it("komşu ilçeler geçerli ve karşılıklı", () => {
    const slugs = new Set(districts.map((d) => d.slug));
    for (const d of districts) {
      for (const n of d.neighbors) {
        expect(slugs.has(n), `${d.slug} → ${n}`).toBe(true);
        expect(districts.find((x) => x.slug === n)!.neighbors, `${n} ↔ ${d.slug}`).toContain(d.slug);
      }
    }
  });

  it("odak hizmetleri geçerli hizmetler", () => {
    for (const d of districts) {
      expect(d.focus.length).toBeGreaterThan(0);
      for (const f of d.focus) expect(SERVICE_SLUGS).toContain(f);
    }
  });

  it("mahalle adresleri benzersiz, ASCII ve ilçe adresleriyle çakışmıyor", () => {
    const districtSlugs = new Set(districtNames.map((d) => d.slug));
    const seen = new Set<string>();
    let total = 0;
    for (const d of districts) {
      for (const m of d.neighborhoods) {
        const s = slugify(m);
        const path = `${d.slug}-${s}`;
        expect(s, m).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        expect(seen.has(path), path).toBe(false);
        expect(districtSlugs.has(path), path).toBe(false);
        seen.add(path);
        total++;
      }
    }
    expect(total).toBeGreaterThan(900);
  });

  it("mahalle adresinden doğru ilçe çözülüyor (önek belirsizliği yok)", () => {
    for (const d of districts) {
      const m = d.neighborhoods[0];
      const found = getDistrictNameFromPath(`/${d.slug}-${slugify(m)}-boyaci`);
      expect(found, `${d.slug}/${m}`).toBe(d.name);
    }
  });

  it("metinler ilçeler arasında tekrar etmiyor", () => {
    const intros = new Set(districts.map((d) => d.intro));
    const tips = new Set(districts.map((d) => d.tip));
    expect(intros.size).toBe(39);
    expect(tips.size).toBe(39);
  });
});
