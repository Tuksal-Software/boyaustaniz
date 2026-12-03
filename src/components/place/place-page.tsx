import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TrustBadges } from "@/components/trust/trust-badges";
import { ProtectionPoints } from "@/components/trust/protection-points";
import { QuickEstimate } from "@/components/calculator/quick-estimate";
import { PromiseSection } from "@/components/sections/promise-section";
import { ProcessSection } from "@/components/sections/process-section";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { ServiceCard } from "@/components/service-card";
import { JsonLd } from "@/components/seo/json-ld";
import { IconArrowRight, IconPin, IconTape, IconWhatsApp } from "@/components/icons";
import { getCatalogService, servicesCatalog } from "@/content/catalog";
import { getService } from "@/content/services";
import { getDistrict } from "@/content/districts";
import { districtHref } from "@/content/district-names";
import { fearsAndAnswers, processSteps } from "@/content/home";
import { districtFaqs, mahalleFaqs, mahalleIntro, sideLabel } from "@/content/place-copy";
import { hashOf, mahalleHref, siblingMahalle, type Place } from "@/lib/places";
import { serviceJsonLd } from "@/lib/jsonld";
import { whatsappHref } from "@/config/site";
import { DEFAULT_QUOTE } from "@/components/trust/quote-document";

export function PlacePage({ place }: { place: Place }) {
  const d = place.district;
  const isMahalle = place.type === "mahalle";
  const m = isMahalle ? place.mahalle : undefined;
  const label = m ?? d.name;
  const href = isMahalle ? mahalleHref(d.slug, place.mahalle) : districtHref(d.slug);
  const focus = d.focus.map((s) => getCatalogService(s)!).filter(Boolean);
  const rest = servicesCatalog.filter((s) => !d.focus.includes(s.slug));
  const faqs = isMahalle ? mahalleFaqs(d, place.mahalle) : districtFaqs(d);
  const waText = `Merhaba, ${isMahalle ? `${d.name} ${m} Mahallesi` : d.name} için boya badana keşfi ve fiyat almak istiyorum.`;
  const quickService = focus.find((s) => s.job === "daire")?.slug ?? "esyali-daire-boyama";
  const neighborhoodsSorted = [...d.neighborhoods].sort((a, b) => a.localeCompare(b, "tr"));
  const siblings = isMahalle ? siblingMahalle(d, place.mahalle, 12) : [];

  const crumbs = [
    { name: "İstanbul", href: "/istanbul-boyaci" },
    { name: `${d.name} boyacı`, href: districtHref(d.slug) },
    ...(isMahalle ? [{ name: m!, href }] : []),
  ];

  return (
    <>
      <JsonLd
        data={serviceJsonLd({
          name: `${label} boya badana`,
          serviceType: "Boya badana",
          description: isMahalle ? mahalleIntro(d, place.mahalle) : d.intro,
          href,
          area: { name: isMahalle ? `${m}, ${d.name}, İstanbul` : `${d.name}, İstanbul`, type: isMahalle ? "Place" : "AdministrativeArea" },
        })}
      />

      <section aria-labelledby="place-title" className="on-dark bg-brand text-white">
        <div className="container-x grid gap-10 pt-7 pb-12 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-20">
          <div className="lg:col-span-7">
            <Breadcrumbs dark items={crumbs} />
            <p className="tape mt-6">
              <IconPin size={15} className="-ml-0.5" />
              {isMahalle ? `${d.name} · ${m} Mahallesi` : `${sideLabel(d)} · ${d.neighborhoods.length} mahalle`}
            </p>
            <h1 id="place-title" className="display-lg mt-5">
              {label} boyacı
              <span className="mt-2 block text-[0.5em] leading-tight font-semibold tracking-tight text-white/80">
                {isMahalle ? "Boya badana, yazılı sabit fiyatla" : "Ev, bina ve iş yeri boyama"}
              </span>
            </h1>
            <p className="lede mt-5 max-w-2xl text-white/85">{isMahalle ? mahalleIntro(d, place.mahalle) : d.intro}</p>
            <ProtectionPoints dark compactOnMobile className="mt-6" />
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:gap-3">
              <Link href="/ucretsiz-kesif" className="btn btn-tape px-3 sm:px-[1.375rem]">
                Ücretsiz keşif <IconArrowRight size={20} className="hidden sm:block" />
              </Link>
              <a href={whatsappHref(waText)} target="_blank" rel="noopener" data-placement="place-hero" className="btn btn-ghost-light px-3 sm:px-[1.375rem]">
                <IconWhatsApp size={20} /> WhatsApp
              </a>
            </div>
            <TrustBadges dark className="mt-6 sm:mt-9" />
          </div>
          <div className="lg:col-span-5">
            <QuickEstimate service={quickService} district={d.slug} className="lg:mt-10" />
          </div>
        </div>
      </section>

      {/* Bölgede öne çıkan işler */}
      <Section tone="paper" labelledBy="place-services">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              id="place-services"
              eyebrow={`${d.name} hizmetleri`}
              title={isMahalle ? `${m} Mahallesi'nde en çok istenen işler` : `${d.name} ilçesinde en çok istenen işler`}
              lede="Bölgenin yapı dokusuna göre en sık yaptığımız işler. Diğer hizmetlerimiz de aynı düzen ve garantiyle geçerli."
            />
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {focus.map((s) => (
              <li key={s.slug}>
                <ServiceCard service={s} description={getService(s.slug)?.menuDescription} />
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Diğer hizmetler">
            {rest.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${s.category}/${s.slug}`}
                  className="inline-flex min-h-10 items-center rounded-lg bg-white px-3 text-[0.9375rem] text-ink-80 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-brand"
                >
                  {s.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Bölgeyi tanıyoruz */}
      <Section tone="white" labelledBy="place-local">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading id="place-local" eyebrow="Bölgeyi tanıyoruz" title={`${d.name} ilçesinde boya işini ne farklı kılıyor?`} />
            <div className="prose-bu mt-8">
              <p>{d.housing}</p>
            </div>
          </div>
          <aside className="lg:col-span-5 lg:pt-14">
            <div className="relative rounded-2xl bg-tape-100 p-6 sm:p-8">
              <span aria-hidden="true" className="absolute -top-3 left-8 h-6 w-24 rotate-[-3deg] rounded-[3px] bg-tape/90" />
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-ink-60 uppercase">
                <IconTape size={18} className="text-ink" /> Ustadan not
              </p>
              <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink">{d.tip}</p>
            </div>
          </aside>
        </div>
      </Section>

      <PromiseSection
        title="Yazılı fiyat. Söz verilen gün. Temiz teslim."
        lede={`${label} için de aynı kurallarla çalışıyoruz: keşif ücretsiz, fiyat yazılı ve sabit, garanti yazılı.`}
        items={fearsAndAnswers}
        quote={{ ...DEFAULT_QUOTE, place: isMahalle ? `${d.name} · ${m}` : `${d.name} · ${d.neighborhoods[hashOf(d.slug) % d.neighborhoods.length]}` }}
      />

      <ProcessSection steps={processSteps} />

      {/* Mahalleler */}
      <Section tone="paper" labelledBy="place-mahalle">
        <div className="container-x">
          {isMahalle ? (
            <>
              <SectionHeading
                id="place-mahalle"
                eyebrow={`${d.name} mahalleleri`}
                title={`${m} çevresinde de buradayız.`}
                lede={`${d.name} ilçesinin ${d.neighborhoods.length} mahallesinin tamamına ücretsiz keşfe geliyoruz.`}
              />
              <ul className="mt-10 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
                {siblings.map((s) => (
                  <li key={s}>
                    <Link href={mahalleHref(d.slug, s)} className="group flex min-h-11 items-center gap-2.5 border-b border-ink/10 py-2 text-[0.9375rem] text-ink-80 hover:text-brand">
                      <span aria-hidden="true" className="h-1.5 w-3 flex-none rounded-[2px] bg-tape" />
                      {s} boyacı
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={districtHref(d.slug)} className="mt-8 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
                {d.name} boyacı sayfası ve tüm mahalleler <IconArrowRight size={18} />
              </Link>
            </>
          ) : (
            <>
              <SectionHeading
                id="place-mahalle"
                eyebrow={`${d.neighborhoods.length} mahalle`}
                title={`${d.name} mahallelerinde boyacı`}
                lede="Mahallenizi seçin; size özel bilgileri ve sık sorulanları görün. Keşif her mahallede ücretsiz."
              />
              <ul className="mt-10 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
                {neighborhoodsSorted.map((s) => (
                  <li key={s}>
                    <Link href={mahalleHref(d.slug, s)} className="flex min-h-11 items-center gap-2.5 border-b border-ink/10 py-2 text-[0.9375rem] text-ink-80 hover:text-brand">
                      <span aria-hidden="true" className="h-1.5 w-3 flex-none rounded-[2px] bg-tape" />
                      {s}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          {d.neighbors.length ? (
            <div className="mt-14 border-t border-ink/12 pt-8">
              <h3 className="text-[1.0625rem] font-semibold">Komşu ilçeler</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {d.neighbors.map((n) => {
                  const nd = getDistrict(n);
                  if (!nd) return null;
                  return (
                    <li key={n}>
                      <Link
                        href={districtHref(n)}
                        className="inline-flex min-h-10 items-center rounded-lg bg-white px-3 text-[0.9375rem] text-ink-80 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-brand"
                      >
                        {nd.name} boyacı
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link href="/istanbul-boyaci" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-[0.9375rem] font-semibold text-brand">
                    Tüm ilçeler <IconArrowRight size={16} />
                  </Link>
                </li>
              </ul>
            </div>
          ) : null}
        </div>
      </Section>

      <Section tone="white" labelledBy="place-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="place-faq" eyebrow="Sık sorulanlar" title={`${label} için sorular`} />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={faqs} />
          </div>
        </div>
      </Section>

      <CtaBand
        title={`${label} için ücretsiz keşif.`}
        text="Size uygun günü söyleyin; ölçüyü alalım, fiyatı yazılı verelim. Söz verdiğimiz gün başlıyoruz."
        whatsappMessage={waText}
      />
    </>
  );
}
