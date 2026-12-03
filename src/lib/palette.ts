import type { PaletteSetId } from "@/content/colors-summary";

/** [ad, hex (# olmadan)] */
export type Color = [name: string, hex: string];
export type PaletteData = { id: PaletteSetId; families: { name: string; colors: Color[] }[] };
export type PickedColor = { name: string; hex: string; family: string; set: PaletteSetId };

const cache = new Map<PaletteSetId, Promise<PaletteData>>();

/** Kartela verisini ihtiyaç anında yükler (sayfa başına bir kez). */
export function loadPalette(id: PaletteSetId): Promise<PaletteData> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/data/colors/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<PaletteData>;
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}

/** Türkçe karakterleri sadeleştirerek arama için normalize eder. */
export function normalizeSearch(s: string): string {
  return s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
}

/** Ad, kod ya da hex ile arama ("9010", "ral 9010", "kırık beyaz", "#F7F9EF"). */
export function searchPalette(data: PaletteData, query: string, limit = 160) {
  const term = normalizeSearch(query.trim().replace(/^#/, ""));
  const out: PickedColor[] = [];
  if (term.length < 2) return { items: out, total: 0 };
  let total = 0;
  for (const f of data.families)
    for (const [name, hex] of f.colors)
      if (normalizeSearch(name).includes(term) || hex.toLowerCase().startsWith(term)) {
        total++;
        if (out.length < limit) out.push({ name, hex, family: f.name, set: data.id });
      }
  return { items: out, total };
}

export function isPaletteSetId(v: string, ids: readonly string[]): v is PaletteSetId {
  return ids.includes(v);
}
