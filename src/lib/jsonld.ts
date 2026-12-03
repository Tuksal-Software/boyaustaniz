import { absoluteUrl, site } from "@/config/site";
import { districtNames } from "@/content/district-names";
import { servicesCatalog, serviceHref } from "@/content/catalog";

export const BUSINESS_ID = `${site.url}/#isletme`;
export const WEBSITE_ID = `${site.url}/#website`;

type Json = Record<string, unknown>;

export function businessJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "HousePainter",
    "@id": BUSINESS_ID,
    name: site.name,
    slogan: site.slogan,
    description: site.description,
    url: site.url,
    telephone: site.phone.e164,
    email: site.email,
    image: absoluteUrl("/opengraph-image.jpg"),
    logo: absoluteUrl("/brand/android-chrome-512x512.png"),
    priceRange: "₺₺",
    currenciesAccepted: "TRY",
    paymentAccepted: "Nakit, Havale/EFT, Kredi Kartı",
    address: {
      "@type": "PostalAddress",
      addressLocality: "İstanbul",
      addressRegion: "İstanbul",
      addressCountry: "TR",
    },
    areaServed: [
      { "@type": "City", name: "İstanbul" },
      ...districtNames.map((d) => ({ "@type": "AdministrativeArea", name: `${d.name}, İstanbul` })),
    ],
    openingHoursSpecification: site.hours.schema.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: site.phone.e164,
      contactType: "customer service",
      areaServed: "TR",
      availableLanguage: ["Turkish"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Boya badana hizmetleri",
      itemListElement: servicesCatalog.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, url: absoluteUrl(serviceHref(s)) },
      })),
    },
    ...(site.social.instagram ? { sameAs: [site.social.instagram] } : {}),
  };
}

export function websiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: site.url,
    name: site.name,
    inLanguage: "tr-TR",
    publisher: { "@id": BUSINESS_ID },
  };
}

export type Crumb = { name: string; href: string };

export function breadcrumbJsonLd(items: Crumb[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function serviceJsonLd(opts: {
  name: string;
  description: string;
  href: string;
  serviceType?: string;
  area?: { name: string; type?: "City" | "AdministrativeArea" | "Place" };
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: opts.serviceType ?? opts.name,
    description: opts.description,
    url: absoluteUrl(opts.href),
    provider: { "@id": BUSINESS_ID },
    areaServed: opts.area
      ? { "@type": opts.area.type ?? "AdministrativeArea", name: opts.area.name }
      : { "@type": "City", name: "İstanbul" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TRY",
      availability: "https://schema.org/InStock",
      description: "Ücretsiz keşif sonrası yazılı, sabit fiyat teklifi",
    },
  };
}

/** JSON-LD'yi güvenli biçimde <script> içine gömer (</script> kaçışı dahil) */
export function serializeJsonLd(data: Json | Json[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
