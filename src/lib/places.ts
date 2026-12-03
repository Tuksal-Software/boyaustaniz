import { districts, getDistrict, type District } from "@/content/districts";
import { slugify } from "@/lib/slug";

export type Place =
  | { type: "ilce"; district: District }
  | { type: "mahalle"; district: District; mahalle: string; mahalleSlug: string };

const SUFFIX = "-boyaci";

export function mahalleHref(districtSlug: string, mahalle: string): string {
  return `/${districtSlug}-${slugify(mahalle)}${SUFFIX}`;
}

/** Tüm ilçe ve mahalle sayfalarının [yer] parametreleri */
export function placeParams(): { yer: string }[] {
  const out: { yer: string }[] = [];
  for (const d of districts) {
    out.push({ yer: `${d.slug}${SUFFIX}` });
    for (const m of d.neighborhoods) out.push({ yer: `${d.slug}-${slugify(m)}${SUFFIX}` });
  }
  return out;
}

/** "kadikoy-boyaci" → ilçe, "kadikoy-caferaga-boyaci" → mahalle */
export function resolvePlace(yer: string): Place | undefined {
  if (!yer.endsWith(SUFFIX)) return undefined;
  const base = yer.slice(0, -SUFFIX.length);
  const direct = getDistrict(base);
  if (direct) return { type: "ilce", district: direct };
  const d = districts
    .filter((x) => base.startsWith(`${x.slug}-`))
    .sort((a, b) => b.slug.length - a.slug.length)[0];
  if (!d) return undefined;
  const rest = base.slice(d.slug.length + 1);
  const mahalle = d.neighborhoods.find((m) => slugify(m) === rest);
  if (!mahalle) return undefined;
  return { type: "mahalle", district: d, mahalle, mahalleSlug: rest };
}

/** Kararlı küçük özet (metin varyantı seçimi için) */
export function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Aynı ilçedeki komşu mahalleler (alfabetik sırada yakın olanlar) */
export function siblingMahalle(d: District, mahalle: string, count = 8): string[] {
  const list = [...d.neighborhoods].sort((a, b) => a.localeCompare(b, "tr"));
  const i = list.indexOf(mahalle);
  const others = list.filter((m) => m !== mahalle);
  if (others.length <= count) return others;
  const start = Math.max(0, Math.min(i - Math.floor(count / 2), others.length - count));
  return others.slice(start, start + count);
}
