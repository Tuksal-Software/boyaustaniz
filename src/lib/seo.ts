import type { Metadata } from "next";
import { absoluteUrl, site } from "@/config/site";

/** Kök dizindeki opengraph-image.jpg / twitter-image.jpg; alt sayfalar openGraph'ı ezdiği için açıkça eklenir. */
const OG_ALT = "Boya Ustanız — boya badana, ev ve iş yeri boyama, İstanbul";
const OG_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: OG_ALT, type: "image/jpeg" };
const TW_IMAGE = { url: "/twitter-image.jpg", alt: OG_ALT };

/**
 * Sayfa meta verisi üretir: başlık, açıklama, kanonik adres ve sosyal önizleme.
 * `title` zaten marka adını içermiyorsa şablon ("| Boya Ustanız") kök düzende eklenir.
 */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(opts.path);
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: site.name,
      url,
      title: opts.title,
      description: opts.description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [TW_IMAGE],
    },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}
