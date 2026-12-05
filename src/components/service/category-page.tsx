import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TrustBadges } from "@/components/trust/trust-badges";
import { ProtectionPoints } from "@/components/trust/protection-points";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { ServiceCard, serviceCardSizes } from "@/components/service-card";
import { ProtectionSection } from "@/components/sections/protection-section";
import { B2BSection } from "@/components/sections/b2b-section";
import { PhotoFrame } from "@/components/ui/photo-frame";
import { categoryPhotos } from "@/content/photos";
import { QuickEstimate } from "@/components/calculator/quick-estimate";
import { IconArrowRight } from "@/components/icons";
import { categoryHref, getCatalogCategory, servicesIn, type CategorySlug } from "@/content/catalog";
import { getCategory, getService } from "@/content/services";
import { protectionSteps } from "@/content/home";

const QUICK: Record<CategorySlug, Parameters<typeof QuickEstimate>[0]["service"]> = {
  "ev-boyama": "daire-boyama",
  "bina-boyama": "dis-cephe-boyama",
  "is-yeri-boyama": "ofis-boyama",
};

export function CategoryPage({ slug }: { slug: CategorySlug }) {
  const cat = getCategory(slug)!;
  const cc = getCatalogCategory(slug)!;
  const list = servicesIn(slug);
  const [p1, p2] = cat.intro.split("\n\n");

  return (
    <>
      <section aria-labelledby="cat-title" className="on-dark bg-brand text-white">
        <div className="container-x grid gap-10 pt-7 pb-12 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-20">
          <div className="lg:col-span-7">
            <Breadcrumbs dark items={[{ name: cc.name, href: categoryHref(slug) }]} />
            <h1 id="cat-title" className="display-lg mt-6">
              {cat.h1}
            </h1>
            <p className="lede mt-5 max-w-2xl text-white/85">{cat.lead}</p>
            <ProtectionPoints dark compactOnMobile className="mt-6" />
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
              <Link href="/fiyat-hesapla" className="btn btn-tape px-3 sm:px-[1.375rem]">
                Fiyat hesapla <IconArrowRight size={20} className="hidden sm:block" />
              </Link>
              <Link href="/ucretsiz-kesif" className="btn btn-ghost-light px-3 sm:px-[1.375rem]">
                Ücretsiz keşif
              </Link>
            </div>
            <TrustBadges dark className="mt-6 sm:mt-9" />
          </div>
          <div className="lg:col-span-5">
            <QuickEstimate service={QUICK[slug]} className="lg:mt-10" />
          </div>
        </div>
      </section>

      <Section tone="paper" labelledBy="list-title">
        <div className="container-x">
          <SectionHeading
            id="list-title"
            eyebrow={`${list.length} hizmet`}
            title="Hangi işi yaptırmak istiyorsunuz?"
            lede="Her hizmetin kendi sayfasında kapsamı, süreyi, sık sorulanları ve fiyat hesaplayıcıyı bulabilirsiniz."
          />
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

      <Section tone="white" labelledBy="intro-title">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading id="intro-title" eyebrow="Nasıl çalışıyoruz" title="Önce dertlerinizi dinliyoruz, sonra fırçayı alıyoruz." />
            <PhotoFrame
              photo={categoryPhotos[slug]}
              sizes="(min-width: 1280px) 30rem, (min-width: 1024px) 38vw, (min-width: 640px) 36rem, 100vw"
              className="mt-8 max-w-xl"
            />
          </div>
          <div className="prose-bu lg:col-span-7">
            <p>{p1}</p>
            {p2 ? <p>{p2}</p> : null}
          </div>
        </div>
      </Section>

      {slug === "is-yeri-boyama" ? <B2BSection /> : <ProtectionSection steps={protectionSteps} />}

      <Section tone="paper" labelledBy="cat-faq-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="cat-faq-title" eyebrow="Sık sorulanlar" title={`${cc.name} hakkında`} />
            <Link href="/sss" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
              Tüm sorular <IconArrowRight size={18} />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={cat.faqs} />
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
