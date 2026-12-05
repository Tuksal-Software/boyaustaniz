import type { Metadata } from "next";
import Link from "next/link";
import { IconCamera } from "@/components/icons";
import { PageHero } from "@/components/ui/page-hero";
import { ColorCatalog } from "@/components/palette/color-catalog";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { paletteSummaries } from "@/content/colors-summary";
import { pageMetadata } from "@/lib/seo";
import type { QA } from "@/content/services";

const filliIc = paletteSummaries.find((p) => p.id === "filli-ic")!;
const filliDis = paletteSummaries.find((p) => p.id === "filli-dis")!;
const ral = paletteSummaries.find((p) => p.id === "ral-klasik")!;
const fmt = (n: number) => n.toLocaleString("tr-TR");

export const metadata: Metadata = pageMetadata({
  title: `Filli Boya Renk Kartelası: ${fmt(filliIc.total)} İç, ${fmt(filliDis.total)} Dış Renk`,
  description: `Filli Boya renk kartelasının tamamı: ${fmt(filliIc.total)} iç ve ${fmt(filliDis.total)} dış cephe rengi; Permolit ve ${ral.total} RAL kodu. Rengi seçin, kendi odanızın fotoğrafında deneyin.`,
  path: "/renk-kartelasi",
});

const FAQS: QA[] = [
  {
    q: "Ekrandaki renk duvarda aynı mı görünür?",
    a: "Tam olarak değil. Ekran ayarları, odanın ışığı ve boyanın parlaklığı rengi değiştirir. Bu yüzden keşifte kartelayı birlikte açıyor, gerekirse duvarda küçük bir deneme yapmayı öneriyoruz.",
  },
  {
    q: "RAL kodu verirsem o renkte boya yapabilir misiniz?",
    a: "Evet. RAL kodunu (örneğin RAL 9010) iletmeniz yeterli; boya, tezgâhta o koda göre renklendirilir. Ekrandaki RAL tonları yaklaşıktır, kesin renk için fiziksel RAL kartelasına bakarız.",
  },
  {
    q: "Kartelada olmayan bir rengi yaptırabilir miyim?",
    a: "Evet. Beğendiğiniz rengin fotoğrafını ya da başka bir markanın kodunu gönderin; en yakın tonu birlikte buluruz.",
  },
  {
    q: "Koyu bir renkten açık renge geçmek fiyatı etkiler mi?",
    a: "Evet. Koyu rengi kapatmak için genellikle ek bir astar ya da kat gerekir. Bu, hesaplayıcıda ve teklifte ayrı bir kalem olarak görünür.",
  },
  {
    q: "Her odayı farklı renge boyatabilir miyim?",
    a: "Elbette. Oda oda farklı renk ya da tek duvarda vurgu rengi fiyatı çok az değiştirir; renkleri teklifte oda oda yazarız.",
  },
];

export default function Page() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Renk kartelası", href: "/renk-kartelasi" }]}
        eyebrow={`Filli Boya · Permolit · RAL`}
        title="Bir ana renge dokunun, tüm ara tonlarını görün."
        lede="Beğendiğiniz rengi seçin, kendi odanızın fotoğrafında deneyin ve tek dokunuşla WhatsApp'tan bize gönderin. Fiyatı o renkle verelim."
        size="md"
      >
        <Link href="/renk-dene" className="btn btn-ghost mt-6 max-w-full whitespace-normal">
          <IconCamera size={20} /> Odanızın fotoğrafında deneyin
        </Link>
      </PageHero>
      <Section tone="paper" labelledBy="kartela-title" className="pt-10! sm:pt-12!">
        <div className="container-x">
          <h2 id="kartela-title" className="sr-only">
            Renk kartelası
          </h2>
          <ColorCatalog summaries={paletteSummaries} />
        </div>
      </Section>
      <Section tone="white" labelledBy="renk-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="renk-faq" eyebrow="Sık sorulanlar" title="Renk seçimi" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </Section>
      <CtaBand title="Rengi seçtiniz mi? Gerisi bizde." />
    </>
  );
}
