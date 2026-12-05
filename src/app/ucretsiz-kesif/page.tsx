import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { LeadForm } from "@/components/forms/lead-form";
import { TrustBadges } from "@/components/trust/trust-badges";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { IconCalendar, IconCheck, IconClock, IconPhone, IconSurvey, IconWhatsApp } from "@/components/icons";
import { site, telHref, whatsappHref } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PhotoFrame } from "@/components/ui/photo-frame";
import { surveyPhoto } from "@/content/photos";
import type { QA } from "@/content/services";

export const metadata: Metadata = pageMetadata({
  title: "Ücretsiz Keşif Randevusu | Yazılı Sabit Fiyat",
  description:
    "İstanbul'un 39 ilçesinde ücretsiz boya badana keşfi. Ölçü, renk ve fiyat yerinde; yazılı, sabit teklif. Formu doldurun, sizi arayıp uygun günü ayarlayalım.",
  path: "/ucretsiz-kesif",
});

const NEXT_STEPS = [
  { icon: IconPhone, t: "Sizi arıyoruz", d: "Mesai saatleri içinde kısa sürede dönüş yapar, işi kısaca konuşuruz." },
  { icon: IconCalendar, t: "Keşif günü", d: "Size uyan gün ve saatte, hafta içi ya da hafta sonu adrese geliriz." },
  { icon: IconSurvey, t: "Yerinde ölçü", d: "Metraj alınır, duvarlar incelenir, isterseniz renk kartelası birlikte açılır." },
  { icon: IconCheck, t: "Yazılı teklif", d: "Kapsam, ürün, başlangıç-teslim günü ve toplam fiyat yazılı gelir. Sonradan değişmez." },
];

const FAQS: QA[] = [
  {
    q: "Keşif gerçekten ücretsiz mi, sizi çağırınca iş vermek zorunda mıyım?",
    a: "Keşif ücretsizdir ve sizi hiçbir şeye bağlamaz. Teklifi inceleyip karar vermek tamamen size kalmış.",
  },
  {
    q: "Keşif ne kadar sürüyor?",
    a: "Bir daire için genellikle 20–40 dakika. Ölçü alır, duvarlara bakar, sorularınızı cevaplarız.",
  },
  {
    q: "Keşfe gelmeden fiyat verebilir misiniz?",
    a: "Fiyat hesaplayıcıyla hemen tahmini bir aralık görebilirsiniz. WhatsApp'tan fotoğraf gönderirseniz aralığı daraltırız. Yazılı ve sabit fiyat ise yerinde görüldükten sonra verilir.",
  },
  {
    q: "Hafta sonu keşfe geliyor musunuz?",
    a: `Evet. ${site.hours.weekdays}, ${site.hours.sunday.toLocaleLowerCase("tr-TR")} saatleri arasında randevu verebiliyoruz.`,
  },
];

export default function Page() {
  return (
    <>
      <section aria-labelledby="kesif-title" className="bg-paper">
        <div className="container-x grid gap-10 pt-7 pb-14 sm:pt-10 lg:grid-cols-12 lg:gap-14 lg:pb-20">
          <div className="lg:col-span-5">
            <Breadcrumbs items={[{ name: "Ücretsiz keşif", href: "/ucretsiz-kesif" }]} />
            <p className="tape mt-6">Ücretsiz · bağlayıcı değil</p>
            <h1 id="kesif-title" className="display-lg mt-5">
              Ücretsiz keşif randevusu
            </h1>
            <p className="lede mt-5 text-ink-60">
              Formu doldurun, sizi arayıp uygun günü ayarlayalım. Ölçüyü yerinde alır, fiyatı yazılı ve sabit veririz.
            </p>
            <TrustBadges compact className="mt-8" />

            <div className="mt-10 hidden lg:block">
              <h2 className="text-[1.0625rem] font-semibold">Formdan sonra ne oluyor?</h2>
              <ol className="mt-5 space-y-5">
                {NEXT_STEPS.map(({ icon: Icon, t, d }, i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid size-10 flex-none place-items-center rounded-xl bg-ink text-tape">
                      <Icon size={20} />
                    </span>
                    <div>
                      <p className="font-semibold">
                        <span className="tabular text-ink-40">{i + 1}. </span>
                        {t}
                      </p>
                      <p className="mt-0.5 text-[0.9375rem] leading-snug text-ink-60">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <PhotoFrame photo={surveyPhoto} sizes="(min-width: 1280px) 30rem, 38vw" aspect="aspect-[16/10]" className="mt-10" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[1.25rem] bg-white p-5 shadow-[0_30px_60px_-30px_rgb(15_27_61/0.45)] sm:p-8">
              <LeadForm />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <a href={telHref} data-placement="kesif-page" className="btn btn-ink">
                <IconPhone size={20} /> Hemen arayın: <span className="tabular">{site.phone.display}</span>
              </a>
              <a href={whatsappHref()} target="_blank" rel="noopener" data-placement="kesif-page" className="btn btn-wa">
                <IconWhatsApp size={20} /> WhatsApp&apos;tan yazın
              </a>
            </div>
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-60">
              <IconClock size={16} /> {site.hours.label}
            </p>
          </div>
        </div>
      </section>

      <Section tone="white" labelledBy="next-title" className="lg:hidden">
        <div className="container-x">
          <SectionHeading id="next-title" title="Formdan sonra ne oluyor?" />
          <PhotoFrame photo={surveyPhoto} sizes="(min-width: 640px) 36rem, 100vw" aspect="aspect-[16/10]" className="mt-8 max-w-xl" />
          <ol className="mt-8 space-y-6">
            {NEXT_STEPS.map(({ icon: Icon, t, d }) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-10 flex-none place-items-center rounded-xl bg-ink text-tape">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="mt-0.5 text-[0.9375rem] leading-snug text-ink-60">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="paper" labelledBy="kesif-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="kesif-faq" eyebrow="Sık sorulanlar" title="Keşif hakkında" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </Section>
    </>
  );
}
