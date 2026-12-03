import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { PlaceSearch, type PlaceItem } from "@/components/place/place-search";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { TrustBadges } from "@/components/trust/trust-badges";
import { districts } from "@/content/districts";
import { districtHref } from "@/content/district-names";
import { mahalleHref } from "@/lib/places";
import { pageMetadata } from "@/lib/seo";
import type { QA } from "@/content/services";

const total = districts.reduce((n, d) => n + d.neighborhoods.length, 0);

export const metadata: Metadata = pageMetadata({
  title: "İstanbul Boyacı | 39 İlçe, Tüm Mahalleler",
  description: `İstanbul'un 39 ilçesi ve ${total.toLocaleString("tr-TR")} mahallesinde boya badana. Ücretsiz keşif, yazılı sabit fiyat, eşya koruma ve temiz teslimat. İlçenizi seçin.`,
  path: "/istanbul-boyaci",
});

const FAQS: QA[] = [
  {
    q: "Hangi ilçelere geliyorsunuz?",
    a: "İstanbul'un Anadolu ve Avrupa yakasındaki 39 ilçenin tamamına geliyoruz. Keşif her ilçede ücretsizdir.",
  },
  {
    q: "Uzak ilçeler için ek ulaşım ücreti alıyor musunuz?",
    a: "Ulaşım ve malzeme taşıma keşifte planlanır ve teklife baştan dahil edilir. Teklifte yazmayan bir ücret sonradan çıkmaz.",
  },
  {
    q: "Mahallemi listede bulamadım, yine de gelir misiniz?",
    a: "Elbette. Liste resmî mahalle adlarına göre hazırlandı; semt adıyla aramış olabilirsiniz. Adresinizi WhatsApp'tan yazmanız yeterli.",
  },
];

export default function Page() {
  const items: PlaceItem[] = districts.flatMap((d) => [
    { name: d.name, district: d.name, href: districtHref(d.slug), type: "ilce" as const },
    ...d.neighborhoods.map((m) => ({ name: m, district: d.name, href: mahalleHref(d.slug, m), type: "mahalle" as const })),
  ]);
  const sides = [
    { key: "anadolu", label: "Anadolu Yakası" },
    { key: "avrupa", label: "Avrupa Yakası" },
  ] as const;

  return (
    <>
      <PageHero
        crumbs={[{ name: "İstanbul", href: "/istanbul-boyaci" }]}
        eyebrow={`39 ilçe · ${total.toLocaleString("tr-TR")} mahalle`}
        title="İstanbul'un her mahallesine boyacı."
        lede="Anadolu'dan Avrupa yakasına, Adalar'dan Silivri'ye. Keşif her yerde ücretsiz, fiyat her yerde yazılı ve sabit."
      >
        <div className="mt-8">
          <PlaceSearch items={items} />
        </div>
      </PageHero>

      {sides.map((side, i) => {
        const list = districts.filter((d) => d.side === side.key).sort((a, b) => a.name.localeCompare(b.name, "tr"));
        return (
          <Section key={side.key} tone={i === 0 ? "white" : "paper"} labelledBy={`side-${side.key}`}>
            <div className="container-x">
              <SectionHeading id={`side-${side.key}`} eyebrow={`${list.length} ilçe`} title={side.label} />
              <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((d) => (
                  <li key={d.slug}>
                    <Link
                      href={districtHref(d.slug)}
                      className={`group flex h-full flex-col rounded-2xl p-5 transition-[transform,box-shadow] hover:-translate-y-0.5 ${
                        i === 0 ? "bg-paper hover:shadow-card" : "bg-white shadow-card"
                      }`}
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-[1.1875rem] font-semibold tracking-tight group-hover:text-brand">{d.name} boyacı</span>
                        <span className="tabular text-[0.8125rem] text-ink-40">{d.neighborhoods.length} mahalle</span>
                      </span>
                      <span className="mt-2 line-clamp-2 text-[0.9375rem] leading-snug text-ink-60">
                        {[...d.neighborhoods].sort((a, b) => a.localeCompare(b, "tr")).slice(0, 6).join(", ")}
                        {d.neighborhoods.length > 6 ? "…" : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        );
      })}

      <Section tone="white" labelledBy="ist-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="ist-faq" eyebrow="Sık sorulanlar" title="Bölgeler hakkında" />
            <TrustBadges compact className="mt-8" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
