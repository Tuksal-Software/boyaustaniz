/**
 * İstanbul'un 39 ilçesi — istemci tarafında da kullanılan hafif liste
 * (menü, form seçimi, WhatsApp mesajı). Ayrıntılı içerik `districts.ts` içindedir.
 */
import { slugify } from "@/lib/slug";

export type Side = "avrupa" | "anadolu";

const RAW: [string, Side][] = [
  ["Adalar", "anadolu"],
  ["Arnavutköy", "avrupa"],
  ["Ataşehir", "anadolu"],
  ["Avcılar", "avrupa"],
  ["Bağcılar", "avrupa"],
  ["Bahçelievler", "avrupa"],
  ["Bakırköy", "avrupa"],
  ["Başakşehir", "avrupa"],
  ["Bayrampaşa", "avrupa"],
  ["Beşiktaş", "avrupa"],
  ["Beykoz", "anadolu"],
  ["Beylikdüzü", "avrupa"],
  ["Beyoğlu", "avrupa"],
  ["Büyükçekmece", "avrupa"],
  ["Çatalca", "avrupa"],
  ["Çekmeköy", "anadolu"],
  ["Esenler", "avrupa"],
  ["Esenyurt", "avrupa"],
  ["Eyüpsultan", "avrupa"],
  ["Fatih", "avrupa"],
  ["Gaziosmanpaşa", "avrupa"],
  ["Güngören", "avrupa"],
  ["Kadıköy", "anadolu"],
  ["Kağıthane", "avrupa"],
  ["Kartal", "anadolu"],
  ["Küçükçekmece", "avrupa"],
  ["Maltepe", "anadolu"],
  ["Pendik", "anadolu"],
  ["Sancaktepe", "anadolu"],
  ["Sarıyer", "avrupa"],
  ["Silivri", "avrupa"],
  ["Sultanbeyli", "anadolu"],
  ["Sultangazi", "avrupa"],
  ["Şile", "anadolu"],
  ["Şişli", "avrupa"],
  ["Tuzla", "anadolu"],
  ["Ümraniye", "anadolu"],
  ["Üsküdar", "anadolu"],
  ["Zeytinburnu", "avrupa"],
];

export type DistrictName = { slug: string; name: string; side: Side };

export const districtNames: DistrictName[] = RAW.map(([name, side]) => ({ slug: slugify(name), name, side }));

export function districtHref(slug: string): string {
  return `/${slug}-boyaci`;
}

/** "/kadikoy-boyaci" veya "/kadikoy-caferaga-boyaci" → "Kadıköy" */
export function getDistrictNameFromPath(pathname: string): string | undefined {
  const seg = pathname.split("/").filter(Boolean)[0];
  if (!seg?.endsWith("-boyaci")) return undefined;
  const base = seg.slice(0, -"-boyaci".length);
  const match = districtNames
    .filter((d) => base === d.slug || base.startsWith(`${d.slug}-`))
    .sort((a, b) => b.slug.length - a.slug.length)[0];
  return match?.name;
}
