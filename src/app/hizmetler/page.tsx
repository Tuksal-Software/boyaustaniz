import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { ServiceCard, serviceCardSizes } from "@/components/service-card";
import { CtaBand } from "@/components/ui/cta-band";
import { TrustBadges } from "@/components/trust/trust-badges";
import { IconArrowRight } from "@/components/icons";
import { categoriesCatalog, categoryHref, servicesIn } from "@/content/catalog";
import { getService } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Hizmetlerimiz | Ev, Bina ve İş Yeri Boyama",
  description:
    "Eşyalı ve boş daire, tek oda, kapı-kasa, mutfak dolabı, dış cephe, apartman merdiveni, ofis, mağaza ve kafe boyama. Ücretsiz keşif, yazılı sabit fiyat, iş garantisi.",
  path: "/hizmetler",
});

export default function Page() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Hizmetler", href: "/hizmetler" }]}
        eyebrow="10 hizmet · 3 alan"
        title="Ne boyatacaksınız?"
        lede="Her işin kendi tekniği ve koruma düzeni var. İşinizi seçin; kapsamı, süreyi, sık sorulanları ve tahmini fiyatı görün."
        aside={<TrustBadges compact />}
      />
      {categoriesCatalog.map((c, i) => {
        const list = servicesIn(c.slug);
        return (
          <Section key={c.slug} tone={i % 2 ? "paper" : "white"} labelledBy={`cat-${c.slug}`}>
            <div className="container-x">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <SectionHeading id={`cat-${c.slug}`} eyebrow={`${list.length} hizmet`} title={c.name} lede={c.blurb} />
                <Link href={categoryHref(c.slug)} className="btn btn-ghost btn-sm self-start lg:self-end">
                  {c.name} sayfası <IconArrowRight size={18} />
                </Link>
              </div>
              <ul className={`mt-10 grid gap-4 sm:grid-cols-2 ${list.length === 4 ? "lg:grid-cols-4" : list.length > 4 ? "lg:grid-cols-3 xl:grid-cols-5" : "lg:grid-cols-3"}`}>
                {list.map((s) => (
                  <li key={s.slug}>
                    <ServiceCard
                  service={s}
                  description={getService(s.slug)?.menuDescription}
                  sizes={list.length === 4 ? serviceCardSizes(4) : list.length > 4 ? serviceCardSizes(3, 5) : serviceCardSizes(3)}
                />
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        );
      })}
      <CtaBand />
    </>
  );
}
