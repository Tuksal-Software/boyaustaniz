import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { QuoteDocument } from "@/components/trust/quote-document";
import { TrustBadges } from "@/components/trust/trust-badges";
import { IconCalendar, IconCheck, IconClose, IconPriceLock, IconShield, IconBroom } from "@/components/icons";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import type { QA } from "@/content/services";

const years = site.guaranteeMonths / 12;

export const metadata: Metadata = pageMetadata({
  title: `Garanti ve Sabit Fiyat Sözü | ${years} Yıl İşçilik Garantisi`,
  description: `Yazılı teklif neyse son ödeme odur. ${years} yıl yazılı işçilik garantisi, söz verilen günde başlangıç ve temiz teslim. Koşulları açıkça okuyun.`,
  path: "/garanti",
});

const PROMISES = [
  {
    icon: IconPriceLock,
    title: "Sabit fiyat",
    text: "Keşifte gördüğümüz her şey yazılı teklife girer. Teklifte yazan rakam, iş bitince ödediğiniz rakamdır.",
  },
  {
    icon: IconShield,
    title: `${years} yıl işçilik garantisi`,
    text: "Teslimde yazılı garanti belgesi verilir. Uygulamadan kaynaklanan kusurları ücretsiz düzeltiriz.",
  },
  {
    icon: IconCalendar,
    title: "Söz verilen gün",
    text: "Başlangıç ve teslim günü teklifte yazar. Bir aksilik olursa en geç bir gün önceden haber veririz.",
  },
  {
    icon: IconBroom,
    title: "Temiz teslim",
    text: "Bantlar sökülür, zemin süpürülür ve silinir, eşyalar yerine konur. Evi sizinle birlikte gezeriz.",
  },
];

const COVERED = [
  "Boyada kabarma, kabuklanma ya da dökülme",
  "Rulo izi, fırça izi, ton farkı ve lekelenme",
  "Boyanın tutmaması, alttaki rengin gölge yapması",
  "Alçı ve macun yapılan yerlerde çökme ya da belirginleşme",
  "Bant çizgisinde taşma ve kirli kenarlar",
];

const NOT_COVERED = [
  "Kaynağı giderilmemiş su kaçağı ve rutubetin yeniden yaptığı hasar",
  "Binadaki yapısal hareketten doğan yeni çatlaklar",
  "Darbe, çizik, sert deterjan ya da aşındırıcıyla temizlik",
  "Müşterinin temin ettiği boyanın kalitesinden kaynaklanan sorunlar",
];

const FAQS: QA[] = [
  {
    q: "Fiyat hangi durumda değişebilir?",
    a: "Yalnızca siz teklifte olmayan yeni bir iş istediğinizde. Örneğin bir odayı daha eklemek ya da kapıları da boyatmak. Bu durumda ek iş ve fiyatı önce yazılı olarak onayınıza sunulur; onaylamazsanız yapılmaz.",
  },
  {
    q: "İş sırasında duvarın içinden beklenmedik bir sorun çıkarsa?",
    a: "Keşifte görülemeyen bir sorun çıkarsa (örneğin sıvanın altında gizli kabarma) önce size fotoğrafıyla gösteririz. Ne yapılacağına birlikte karar verilir, ek iş ancak yazılı onayınızla yapılır.",
  },
  {
    q: "Garanti için ne yapmam gerekiyor?",
    a: "Telefon ya da WhatsApp'tan bize ulaşıp sorunu fotoğrafla göstermeniz yeterli. Yerinde bakar, uygulamadan kaynaklanıyorsa ücretsiz düzeltiriz.",
  },
  {
    q: "Eşyama zarar gelirse ne oluyor?",
    a: "Eşyalar örtülmeden çalışmaya başlamayız. Yine de bir damla kaçarsa temizliği bizden; bizden kaynaklı bir hasar olursa sizinle birlikte çözüm buluruz.",
  },
];

export default function Page() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Garanti", href: "/garanti" }]}
        eyebrow="Sözümüz yazılı"
        title="Yazılı teklif neyse, son ödeme o."
        lede={`Sürpriz maliyet yok, söz verilen günde başlangıç, temiz teslim ve ${years} yıl yazılı işçilik garantisi. Koşulları aşağıda açıkça yazdık.`}
        aside={<TrustBadges compact />}
      />

      <Section tone="white" labelledBy="promises-title">
        <div className="container-x">
          <SectionHeading id="promises-title" eyebrow="Dört söz" title="Neyin arkasında duruyoruz?" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="reveal rounded-2xl bg-paper p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-brand text-white">
                  <Icon size={24} />
                </span>
                <h3 className="mt-5 text-[1.25rem] font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-80">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="paper" labelledBy="scope-title">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <SectionHeading
              id="scope-title"
              eyebrow="İşçilik garantisi"
              title={`${years} yıl boyunca neler kapsamda?`}
              lede="Garanti, uygulamadan kaynaklanan kusurları kapsar. Kapsam dışındaki durumları da baştan yazıyoruz; sonradan tartışma çıkmasın."
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-card">
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className="grid size-7 place-items-center rounded-md bg-ok text-white">
                    <IconCheck size={18} />
                  </span>
                  Kapsamda
                </h3>
                <ul className="mt-4 space-y-3">
                  {COVERED.map((c) => (
                    <li key={c} className="flex gap-2.5 leading-snug">
                      <IconCheck size={18} className="mt-0.5 flex-none text-ok" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl p-6 shadow-[inset_0_0_0_1.5px_var(--color-line)]">
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className="grid size-7 place-items-center rounded-md bg-ink-60 text-white">
                    <IconClose size={18} />
                  </span>
                  Kapsam dışında
                </h3>
                <ul className="mt-4 space-y-3">
                  {NOT_COVERED.map((c) => (
                    <li key={c} className="flex gap-2.5 leading-snug text-ink-80">
                      <IconClose size={18} className="mt-0.5 flex-none text-ink-40" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 lg:pt-6">
            <QuoteDocument className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]" />
          </div>
        </div>
      </Section>

      <Section tone="white" labelledBy="g-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="g-faq" eyebrow="Sık sorulanlar" title="Garanti ve fiyat" />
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
