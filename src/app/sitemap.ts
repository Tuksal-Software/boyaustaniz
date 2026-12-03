import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { categoriesCatalog, categoryHref, servicesCatalog, serviceHref } from "@/content/catalog";
import { placeParams, resolvePlace } from "@/lib/places";

/** İçerik sürümü: içerik güncellendiğinde değiştirin. */
const CONTENT_UPDATED = "2026-12-03";

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({
    url: absoluteUrl(path),
    lastModified: CONTENT_UPDATED,
    changeFrequency,
    priority,
  });
  return [
    entry("/", 1, "weekly"),
    entry("/fiyat-hesapla", 0.9, "monthly"),
    entry("/ucretsiz-kesif", 0.8),
    entry("/hizmetler", 0.8),
    ...categoriesCatalog.map((c) => entry(categoryHref(c.slug), 0.8)),
    ...servicesCatalog.map((s) => entry(serviceHref(s), 0.9)),
    entry("/renk-kartelasi", 0.7),
    entry("/renk-dene", 0.7),
    entry("/istanbul-boyaci", 0.8),
    ...placeParams().map(({ yer }) => entry(`/${yer}`, resolvePlace(yer)?.type === "ilce" ? 0.7 : 0.5)),
    entry("/garanti", 0.6),
    entry("/nasil-calisiyoruz", 0.6),
    entry("/sss", 0.6),
    entry("/iletisim", 0.6),
    entry("/kvkk", 0.2, "yearly"),
    entry("/cerez-politikasi", 0.2, "yearly"),
  ];
}
