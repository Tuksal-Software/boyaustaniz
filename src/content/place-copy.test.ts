import { describe, expect, it } from "vitest";
import { districts } from "./districts";
import { districtMeta, mahalleMeta } from "./place-copy";

describe("bölge sayfası meta metinleri", () => {
  it("tüm ilçe ve mahallelerde başlık ≤ 70, açıklama 70–165 karakter ve tekil", () => {
    const titles = new Set<string>();
    const descs = new Set<string>();
    for (const d of districts) {
      const metas = [districtMeta(d), ...d.neighborhoods.map((m) => mahalleMeta(d, m))];
      for (const meta of metas) {
        expect(meta.title.length, meta.title).toBeLessThanOrEqual(70);
        expect(meta.description.length, meta.description).toBeLessThanOrEqual(165);
        expect(meta.description.length, meta.description).toBeGreaterThanOrEqual(70);
        expect(titles.has(meta.title), meta.title).toBe(false);
        expect(descs.has(meta.description), meta.description).toBe(false);
        titles.add(meta.title);
        descs.add(meta.description);
      }
    }
  });
});
