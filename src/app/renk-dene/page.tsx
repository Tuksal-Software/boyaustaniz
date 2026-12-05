import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { WallVisualizer } from "@/components/visualizer/wall-visualizer";
import { IconArrowRight } from "@/components/icons";
import { paletteSummaries } from "@/content/colors-summary";
import { pageMetadata } from "@/lib/seo";
import type { QA } from "@/content/services";

export const metadata: Metadata = pageMetadata({
  title: "Odanızda Renk Deneyin | Duvar Rengi Deneme Aracı",
  description:
    "Bir renge dokunun, örnek odanın duvarları anında boyansın. Filli Boya, Permolit ya da RAL rengini kendi odanızın fotoğrafında da deneyin.",
  path: "/renk-dene",
});

const TIPS = [
  ["Karşıdan çekin", "Duvarın büyük kısmı kadrajda olsun; telefonu göğüs hizasında, dik tutun."],
  ["Gün ışığı en iyisi", "Gündüz, perdeler açıkken çekin. Sarı lamba ışığı renkleri olduğundan sıcak gösterir."],
  ["Dokunarak düzeltin", "Eksik kalan yere dokunursanız eklenir; taşan yere dokunursanız orası çıkarılır."],
] as const;

const FAQS: QA[] = [
  {
    q: "Fotoğrafım bir yere yükleniyor mu?",
    a: "Hayır. Fotoğraf yalnızca sizin telefonunuzda ya da bilgisayarınızda işlenir; sunucumuza gönderilmez ve kaydedilmez. Görseli bize iletmek isterseniz kendiniz kaydedip WhatsApp'tan gönderirsiniz.",
  },
  {
    q: "Kendi fotoğrafımda duvar neden tam boyanmadı ya da tavana taştı?",
    a: "Araç, dokunduğunuz noktadan başlayıp benzer renkteki yüzeyi bulur. Beyaz duvar ile beyaz tavan gibi neredeyse aynı renkteki yüzeyler birbirine karışabilir. Taşan yere dokunmanız yeterli: orası çıkarılır ve sınır en belirgin köşeye oturur. Eksik kalan yere dokunursanız eklenir; “Baştan başla” ile boyayı tümden kaldırabilirsiniz. Örnek odada duvarlar hazır seçilidir, yalnızca renge dokunursunuz.",
  },
  {
    q: "Ekrandaki renk gerçekte de aynı mı görünür?",
    a: "Yaklaşık olarak. Ekran ayarları, odanın ışığı ve boyanın parlaklığı rengi değiştirir; RAL ve kartela renklerinin ekrandaki karşılıkları da yaklaşıktır. Kararı vermeden önce keşifte kartelayı birlikte açıyor, gerekirse duvarda küçük bir deneme yapıyoruz.",
  },
  {
    q: "Bir duvarı farklı renge boyatmak istiyorum (vurgu duvarı).",
    a: "İki rengi ayrı ayrı deneyip ikisinin kodunu WhatsApp'tan gönderin. Keşifte hangi duvara hangi rengin gideceğini kartelayı açarak birlikte planlarız.",
  },
  {
    q: "Beğendiğim rengi size nasıl iletirim?",
    a: "“Rengi WhatsApp'tan gönder” düğmesi renk adını ve kodunu hazır bir mesaja yazar. Kendi odanızda denediyseniz kaydettiğiniz görseli de aynı sohbete ekleyin; fiyatı bu renkle veririz.",
  },
];

export default function Page() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Odanızda deneyin", href: "/renk-dene" }]}
        eyebrow="Renk deneme aracı"
        title="Rengi önce kendi duvarınızda görün."
        lede="Bir renge dokunun, örnek odanın duvarları anında o renge boyansın. Dilerseniz kendi odanızın fotoğrafını yükleyin; gölgeler ve ışık korunur."
        size="md"
      />

      <Section tone="paper" labelledBy="dene-title" className="pt-8! sm:pt-10!">
        <div className="container-x">
          <h2 id="dene-title" className="sr-only">
            Renk deneme alanı
          </h2>
          <WallVisualizer summaries={paletteSummaries} />
        </div>
      </Section>

      <Section tone="white" labelledBy="ipucu-title">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="ipucu-title" eyebrow="İyi sonuç için" title="Kendi fotoğrafınızla denerken" />
            <Link href="/renk-kartelasi" className="mt-6 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              Tüm kartelaya göz atın <IconArrowRight size={18} />
            </Link>
          </div>
          <ol className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            {TIPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-paper p-5">
                <span className="tabular text-[0.8125rem] font-bold text-ink-60">0{i + 1}</span>
                <p className="mt-2 text-[1.0625rem] font-semibold">{t}</p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-60">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="paper" labelledBy="dene-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="dene-faq" eyebrow="Sık sorulanlar" title="Renk deneme aracı" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </Section>

      <CtaBand title="Rengi buldunuz mu? Gerisi bizde." />
    </>
  );
}
