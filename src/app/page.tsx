import Link from "next/link";
import type { Metadata } from "next";
import { HomeHero } from "@/components/home/hero";
import { PromiseSection } from "@/components/sections/promise-section";
import { ProtectionSection } from "@/components/sections/protection-section";
import { ProcessSection } from "@/components/sections/process-section";
import { B2BSection } from "@/components/sections/b2b-section";
import { DistrictsSection } from "@/components/sections/districts-section";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { ServiceCard, serviceCardSizes } from "@/components/service-card";
import { QuickEstimate } from "@/components/calculator/quick-estimate";
import { PaletteTeaser } from "@/components/palette/palette-teaser";
import { InstagramFeed } from "@/components/instagram-feed";
import { IconArrowRight, IconCamera, IconCheck } from "@/components/icons";
import { categoriesCatalog, categoryHref, servicesIn } from "@/content/catalog";
import { services } from "@/content/services";
import { fearsAndAnswers, homeFaqs, processSteps, protectionSteps } from "@/content/home";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Boya Ustanız | İstanbul Boya Badana, Sabit Fiyat ve Garanti",
  absoluteTitle: true,
  description:
    "İstanbul'da eşyalı ve boş daire, dış cephe, merdiven, ofis ve dükkan boyama. Ücretsiz keşif, yazılı sabit fiyat, hışır örtü ile koruma ve işçilik garantisi.",
  path: "/",
});

export default function HomePage() {
  const menuDesc = Object.fromEntries(services.map((s) => [s.slug, s.menuDescription]));
  return (
    <>
      <HomeHero />

      <PromiseSection
        title="En ucuz olmak için değil, sözümüzü tutmak için çalışıyoruz."
        lede="Boya badanada müşteri yalnızca duvarlarını boyatmak istemez. Eşyası zarar görmesin, usta söylediği gün gelsin, fiyat sonradan değişmesin, iş temiz bitsin ister. Biz de tam olarak bunları yazılı olarak taahhüt ediyoruz."
        items={fearsAndAnswers}
      />

      <Section tone="white" labelledBy="services-title" id="hizmetler">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              id="services-title"
              eyebrow="Hizmetler"
              title="Ne boyatacaksınız?"
              lede="Her işin kendi tekniği, kendi koruma düzeni var. İşinizi seçin; kapsamı, süreyi ve tahmini fiyatı görün."
            />
            <Link href="/hizmetler" className="btn btn-ghost btn-sm self-start md:self-auto">
              Tüm hizmetler <IconArrowRight size={18} />
            </Link>
          </div>
          <div className="mt-12 space-y-12">
            {categoriesCatalog.map((cat) => (
              <div key={cat.slug} className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <h3 className="text-[1.375rem] font-semibold tracking-tight">
                    <Link href={categoryHref(cat.slug)} className="hover:text-brand">
                      {cat.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[0.9375rem] text-ink-60">{cat.blurb}</p>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
                  {servicesIn(cat.slug).map((s) => (
                    <li key={s.slug} className="reveal">
                      <ServiceCard service={s} description={menuDesc[s.slug]} sizes={serviceCardSizes(3, 3, 0.75)} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <ProtectionSection steps={protectionSteps} />

      <Section tone="paper" labelledBy="estimate-title">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              id="estimate-title"
              eyebrow="Fiyat hesaplayıcı"
              title="Fiyatı görmek için telefon numaranızı istemiyoruz."
              lede="Ölçüyü girin, fiyat anında çıksın. Hesap açık: işçilik, boya ve hazırlık ayrı ayrı görünür."
            />
            <ul className="mt-8 space-y-3">
              {[
                "İşçilik, boya ve hazırlık kalem kalem",
                "Kaç litre boya, kaç usta, kaç iş günü",
                "Hesabı WhatsApp'tan tek dokunuşla gönderme",
                "Kesin fiyat ücretsiz keşifte, yazılı olarak",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[1.0625rem]">
                  <span className="mt-0.5 grid size-6 flex-none place-items-center rounded-md bg-brand text-white">
                    <IconCheck size={16} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <QuickEstimate />
          </div>
        </div>
      </Section>

      <ProcessSection steps={processSteps} />

      <B2BSection />

      <Section tone="paper" labelledBy="palette-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="palette-title"
              eyebrow="Renk kartelası"
              title="1.284 iç, 522 dış cephe rengi."
              lede="Filli Boya'nın tüm kartelası, Permolit ve RAL kodları sitemizde. Bir renge dokunun, örnek odanın duvarlarında hemen görün; dilerseniz kendi odanızın fotoğrafında deneyin."
            />
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Link href="/renk-kartelasi" className="btn btn-primary">
                Kartelayı aç <IconArrowRight size={20} />
              </Link>
              <Link href="/renk-dene" className="btn btn-ghost">
                <IconCamera size={20} /> Odanızda deneyin
              </Link>
            </div>
          </div>
          <div className="lg:col-span-8">
            <PaletteTeaser />
          </div>
        </div>
      </Section>

      <InstagramFeed />

      <DistrictsSection />

      <Section tone="paper" labelledBy="faq-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="faq-title" eyebrow="Sık sorulanlar" title="Aklınıza takılanlar." />
            <Link href="/sss" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
              Tüm sorular <IconArrowRight size={18} />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <FaqList items={homeFaqs} />
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
