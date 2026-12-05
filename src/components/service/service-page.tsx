import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TrustBadges } from "@/components/trust/trust-badges";
import { ProtectionPoints } from "@/components/trust/protection-points";
import { QuickEstimate } from "@/components/calculator/quick-estimate";
import { Calculator } from "@/components/calculator/calculator";
import { PromiseSection } from "@/components/sections/promise-section";
import { ProcessSection } from "@/components/sections/process-section";
import { B2B_POINTS } from "@/components/sections/b2b-section";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { ServiceCard, serviceCardSizes } from "@/components/service-card";
import { JsonLd } from "@/components/seo/json-ld";
import { PhotoFrame } from "@/components/ui/photo-frame";
import { servicePhotos } from "@/content/photos";
import { IconArrowRight, IconCheck, IconInvoice, IconMoon, IconPhone, IconPlus, IconWhatsApp } from "@/components/icons";
import { categoryHref, getCatalogCategory, getCatalogService, serviceHref, servicesCatalog, servicesIn } from "@/content/catalog";
import { getService, type Service } from "@/content/services";
import { districtHref, districtNames } from "@/content/district-names";
import { serviceJsonLd } from "@/lib/jsonld";
import { site, telHref, whatsappHref } from "@/config/site";
import type { QuoteSample } from "@/components/trust/quote-document";

const QUOTES: Partial<Record<Service["slug"], QuoteSample>> = {
  "dis-cephe-boyama": {
    place: "Kadıköy · Göztepe",
    job: "6 katlı apartman · dış cephe",
    scope: [
      "İskele kurulumu, güvenlik filesi, söküm",
      "Çatlak tamiri, gevşek sıvanın kazınması",
      "Astar + 2 kat silikonlu dış cephe boyası",
      "Pencere ve balkon kenarlarına maskeleme",
      "Sakinlere duyuru, günlük saha temizliği",
    ],
    start: "3 Mayıs",
    end: "28 Mayıs",
    total: "323.250 TL",
  },
  "ofis-boyama": {
    place: "Şişli · Esentepe",
    job: "Ofis · 240 m² açık alan",
    scope: [
      "Hafta sonu çalışma: Cumartesi + Pazar",
      "Masa ve ekipmanlara hışır örtü",
      "Duvarlar 2 kat silinebilir boya",
      "Pazartesi 08:00'e temiz teslim",
      "Faturalı hizmet, imzalı teslim tutanağı",
    ],
    start: "Cumartesi 08:00",
    end: "Pazar 20:00",
    total: "65.000 TL + KDV",
  },
};

export function ServicePage({ service }: { service: Service }) {
  const cat = getCatalogCategory(service.category)!;
  const cs = getCatalogService(service.slug)!;
  const href = serviceHref(cs);
  const related = servicesIn(service.category).filter((s) => s.slug !== service.slug);
  const others = servicesCatalog.filter((s) => s.category !== service.category).slice(0, 3);
  const popular = ["kadikoy", "besiktas", "uskudar", "atasehir", "sisli", "maltepe", "bakirkoy", "sariyer", "kartal", "beylikduzu", "umraniye", "pendik"]
    .map((slug) => districtNames.find((d) => d.slug === slug)!)
    .filter(Boolean);
  const waText = `Merhaba, ${service.name.toLocaleLowerCase("tr-TR")} için ücretsiz keşif ve fiyat almak istiyorum.`;

  return (
    <>
      <JsonLd data={serviceJsonLd({ name: service.name, description: service.metaDescription, href })} />

      {/* İlk ekran */}
      <section aria-labelledby="svc-title" className="on-dark relative overflow-hidden bg-brand text-white">
        <div className="container-x grid gap-10 pt-7 pb-12 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-20">
          <div className="lg:col-span-7">
            <Breadcrumbs
              dark
              items={[
                { name: cat.name, href: categoryHref(cat.slug) },
                { name: cs.shortName, href },
              ]}
            />
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="tape">{cs.code}</span>
              {service.b2b ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-ink/35 px-2.5 py-1 text-[0.8125rem] font-semibold">
                    <IconMoon size={16} className="text-tape" /> Mesai dışı ve hafta sonu çalışma
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-ink/35 px-2.5 py-1 text-[0.8125rem] font-semibold">
                    <IconInvoice size={16} className="text-tape" /> Faturalı / sözleşmeli hizmet
                  </span>
                </>
              ) : null}
            </div>
            <h1 id="svc-title" className="display-lg mt-5">
              {service.h1}
            </h1>
            <p className="lede mt-5 max-w-2xl text-white/85">{service.lead}</p>
            <ProtectionPoints items={service.protection} dark compactOnMobile className="mt-6" />
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
              <Link href="/ucretsiz-kesif" className="btn btn-tape px-3 sm:px-[1.375rem]">
                Ücretsiz keşif <IconArrowRight size={20} className="hidden sm:block" />
              </Link>
              <a href={whatsappHref(waText)} target="_blank" rel="noopener" data-placement="service-hero" className="btn btn-ghost-light px-3 sm:px-[1.375rem]">
                <IconWhatsApp size={20} /> WhatsApp
              </a>
            </div>
            <TrustBadges dark className="mt-6 sm:mt-9" />
          </div>
          <div className="lg:col-span-5">
            <QuickEstimate service={service.slug} className="lg:mt-10" readUrl />
          </div>
        </div>
      </section>

      {/* Söz: garanti + sürpriz maliyet yok */}
      <PromiseSection
        eyebrow="İşin arkasındayız"
        title={service.promise.title}
        lede={service.promise.text}
        items={service.fears}
        quote={QUOTES[service.slug]}
      />

      {/* Kapsam */}
      <Section tone="white" labelledBy="scope-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="scope-title"
              eyebrow="Kapsam"
              title="Fiyata neler dahil?"
              lede="Teklifte yazan her kalem fiyata dahildir. Ayrıca fiyatlanan işleri baştan söyleriz; sonradan eklenmez."
            />
            <PhotoFrame
              photo={servicePhotos[service.slug]}
              sizes="(min-width: 1280px) 26rem, (min-width: 1024px) 30vw, (min-width: 640px) 36rem, 100vw"
              aspect="aspect-[16/10] lg:aspect-[4/3]"
              className="mt-8 max-w-xl"
            />
          </div>
          <div className="grid gap-6 lg:col-span-8 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl bg-paper p-6 sm:p-8">
              <h3 className="flex items-center gap-2 text-[1.0625rem] font-semibold">
                <span className="grid size-7 place-items-center rounded-md bg-brand text-white">
                  <IconCheck size={18} />
                </span>
                Fiyata dahil
              </h3>
              <ul className="mt-5 space-y-3.5">
                {service.includes.map((i) => (
                  <li key={i} className="flex gap-3 text-[1rem] leading-snug">
                    <IconCheck size={20} className="mt-0.5 flex-none text-brand" />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl p-6 shadow-[inset_0_0_0_1.5px_var(--color-line)] sm:p-8">
              <h3 className="flex items-center gap-2 text-[1.0625rem] font-semibold">
                <span className="grid size-7 place-items-center rounded-md bg-tape text-ink">
                  <IconPlus size={18} />
                </span>
                İsterseniz ayrıca
              </h3>
              <ul className="mt-5 space-y-3.5">
                {service.extras.map((i) => (
                  <li key={i} className="flex gap-3 text-[1rem] leading-snug text-ink-80">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-3 flex-none rounded-[2px] bg-tape" />
                    {i}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-ink-60">Ek işler yalnızca sizin yazılı onayınızla teklife eklenir.</p>
            </div>
          </div>
        </div>
      </Section>

      {service.b2b ? (
        <Section tone="ink" labelledBy="b2b-title">
          <div className="container-x">
            <SectionHeading
              id="b2b-title"
              eyebrow="Kurumsal"
              title="İşiniz durmasın diye mesai dışında çalışıyoruz."
              lede="Faturalı ve istenirse sözleşmeli hizmet. Çalışma takvimini sizin açılış ve kapanış saatlerinize göre planlıyoruz."
              dark
            />
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {B2B_POINTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="reveal rounded-2xl bg-white/[0.06] p-6 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]">
                  <span className="grid size-11 place-items-center rounded-xl bg-tape text-ink">
                    <Icon size={24} />
                  </span>
                  <h3 className="mt-4 text-[1.125rem] font-semibold">{title}</h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-white/70">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}

      <ProcessSection title="Adım adım nasıl ilerliyoruz?" steps={service.steps} tone="paper" duration={service.duration} />

      {/* Uzman bilgisi */}
      <Section tone="white" labelledBy="details-title">
        <div className="container-x">
          <SectionHeading id="details-title" eyebrow="Ustasından" title={`${cs.shortName}: bilmeniz gerekenler`} />
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {service.details.map((d, i) => (
              <article key={d.title} className="reveal border-t-2 border-ink pt-5">
                <p aria-hidden="true" className="tabular text-sm font-semibold text-ink-40">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-[1.3125rem] leading-snug font-semibold tracking-tight">{d.title}</h3>
                <p className="mt-3 text-[1rem] leading-relaxed text-ink-80">{d.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {/* Hesaplayıcı */}
      <Section tone="paper" labelledBy="calc-title" id="fiyat">
        <div className="container-x">
          <SectionHeading
            id="calc-title"
            eyebrow="Fiyat hesaplayıcı"
            title={`${cs.shortName} için tahmini fiyat`}
            lede="Ölçü ve tercihlerinizi girin; işçilik, boya ve hazırlık kalem kalem görünsün. Kesin fiyatı ücretsiz keşifte yazılı olarak veririz."
          />
          <div className="mt-12">
            <Calculator initialService={service.slug} servicePicker={false} readUrl />
          </div>
        </div>
      </Section>

      {/* SSS */}
      <Section tone="white" labelledBy="faq-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="faq-title" eyebrow="Sık sorulanlar" title={`${cs.shortName} hakkında sorular`} />
            <div className="mt-8 rounded-2xl bg-paper p-6">
              <p className="text-[0.9375rem] text-ink-80">Sorunuzun cevabı burada yoksa ustamıza doğrudan sorun.</p>
              <div className="mt-4 grid gap-2.5">
                <a href={telHref} data-placement="service-faq" className="btn btn-primary btn-sm">
                  <IconPhone size={18} /> Hemen arayın: <span className="tabular">{site.phone.display}</span>
                </a>
                <a href={whatsappHref(waText)} target="_blank" rel="noopener" data-placement="service-faq" className="btn btn-wa btn-sm">
                  <IconWhatsApp size={18} /> WhatsApp&apos;tan sorun
                </a>
              </div>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={service.faqs} />
          </div>
        </div>
      </Section>

      {/* İlgili hizmetler + bölgeler */}
      <Section tone="paper" labelledBy="related-title">
        <div className="container-x">
          <SectionHeading id="related-title" eyebrow="Diğer hizmetler" title="Bunlar da işinize yarayabilir." />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...related, ...others].slice(0, 4).map((s) => (
              <li key={s.slug}>
                <ServiceCard service={s} description={getService(s.slug)?.menuDescription} sizes={serviceCardSizes(4)} />
              </li>
            ))}
          </ul>
          <div className="mt-14 border-t border-ink/12 pt-8">
            <h3 className="text-[1.0625rem] font-semibold">{cs.shortName} hizmeti verdiğimiz bölgeler</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {popular.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={districtHref(d.slug)}
                    className="inline-flex min-h-10 items-center rounded-lg bg-white px-3 text-[0.9375rem] text-ink-80 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-brand"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/istanbul-boyaci" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-[0.9375rem] font-semibold text-brand">
                  Tüm ilçeler <IconArrowRight size={16} />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </Section>

      <CtaBand
        title={`${cs.shortName} işiniz usta işi olsun.`}
        text="Ücretsiz keşif için size uygun günü söyleyin. Ölçüyü alalım, fiyatı yazılı verelim; sonradan değişmesin."
        whatsappMessage={waText}
      />
    </>
  );
}
