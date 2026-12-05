import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { Calculator } from "@/components/calculator/calculator";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { TrustBadges } from "@/components/trust/trust-badges";
import { IconArrowRight } from "@/components/icons";
import { defaultInput, estimate, formatTL, homePresets, PRICING, type DaireInput } from "@/lib/pricing";
import { CurrentMonth } from "@/components/ui/current-month";
import { istanbulMonthIso } from "@/lib/month";
import { pageMetadata } from "@/lib/seo";
import type { QA } from "@/content/services";

// Başlıktaki yıl derleme anına sabitlenmesin: günlük yenilenir (altbilgideki yıl gibi), yılbaşında kendiliğinden değişir
export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  cacheLife("days");
  const year = istanbulMonthIso(new Date()).slice(0, 4);
  return pageMetadata({
    title: `Boya Badana Fiyat Hesaplama ${year} | Anında Tahmini Fiyat`,
    description:
      "Daire, oda, dış cephe, merdiven ve iş yeri boyama fiyatını telefon numaranızı vermeden hesaplayın. İşçilik, boya ve hazırlık kalem kalem; keşifte yazılı sabit fiyat.",
    path: "/fiyat-hesapla",
  });
}

const FAQS: QA[] = [
  {
    q: "Hesaplayıcıdaki fiyat kesin mi?",
    a: "Hayır, bir tahmindir. Duvarların gerçek durumu, tavan yüksekliği ve tamir ihtiyacı yerinde görülünce kesinleşir. Ücretsiz keşifte verdiğimiz yazılı fiyat ise sabittir; siz yeni bir iş eklemedikçe değişmez.",
  },
  {
    q: "Fiyatı görmek için telefon numaramı vermem gerekiyor mu?",
    a: "Hayır. Fiyatı hemen görürsünüz. Numaranızı yalnızca ücretsiz keşif randevusu almak isterseniz siz paylaşırsınız.",
  },
  {
    q: "Net alanı bilmiyorum, ne yapmalıyım?",
    a: "Oda sayısını seçmeniz yeterli; ortalama net alanı biz yazarız. Tapu ya da kira sözleşmesindeki brüt alan genellikle net alandan yüzde 15–20 kadar büyüktür.",
  },
  {
    q: "Fiyata boya dahil mi?",
    a: "\"Sadece işçilik\" seçmediğiniz sürece boya, astar, alçı, bant ve örtü gibi tüm sarf malzemesi fiyata dahildir. Kullanılacak ürünün markası ve adı teklifte yazar.",
  },
  {
    q: "Filli Boya mı, Permolit mi?",
    a: "Hesaplayıcıda boya markasını seçebilirsiniz. Filli Boya daha geniş kartelası olan, biraz daha pahalı bir markadır; Permolit daha ekonomiktir. Marka yalnızca malzeme kalemini değiştirir, işçilik aynı kalır. Keşifte duvarınıza ve bütçenize göre hangisini önerdiğimizi de söyleriz.",
  },
  {
    q: "Eşyalı evde fiyat neden daha yüksek?",
    a: "Eşyaları toplamak, hışır örtüyle sarmak, zemin ve kenarları korumak ve her akşam toparlamak ayrı bir işçiliktir. Bu emeği gizlemek yerine hesapta ayrı bir kalem olarak gösteriyoruz.",
  },
  {
    q: "Fiyatlara KDV dahil mi?",
    a: "Ev boyama tahminleri son ödeme tutarını gösterir. İş yeri, dış cephe ve apartman işlerinde faturalı hizmet verdiğimiz için tahminlere KDV ayrıca eklenir; bu, teklifte açıkça yazılır.",
  },
];

/** "24.000 – 29.500 TL" */
function range(e: { low: number; high: number }) {
  return `${formatTL(e.low).replace(/\s*TL$/, "")} – ${formatTL(e.high)}`;
}

function daire(area: number, furnished: boolean, brand: DaireInput["brand"] = "filli") {
  const input: DaireInput = { ...(defaultInput("daire") as DaireInput), area, furnished, brand };
  return estimate(input);
}

export default function Page() {
  const rows = homePresets.map((p) => ({ label: p.label, area: p.area, bos: daire(p.area, false), esyali: daire(p.area, true) }));
  // Permolit ile 2+1 eşyalı dairede ne kadar daha ekonomik (yüzde, yuvarlanmış)
  const permolitSaving = Math.round((1 - daire(85, true, "permolit").raw / daire(85, true).raw) * 100);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Fiyat hesapla", href: "/fiyat-hesapla" }]}
        eyebrow={
          <>
            Birim fiyatlar: <CurrentMonth />
          </>
        }
        title="Boya badana fiyatını şimdi hesaplayın."
        lede="Telefon numaranızı sormadan, anında tahmini fiyat. İşçilik, boya ve hazırlık kalem kalem görünür. Kesin fiyatı ücretsiz keşifte yerinde ölçüp yazılı olarak veririz."
        size="md"
        aside={<TrustBadges compact />}
      />

      <Section tone="white" labelledBy="calc-heading" className="pt-10! sm:pt-12!">
        <div className="container-x">
          <h2 id="calc-heading" className="sr-only">
            Fiyat hesaplayıcı
          </h2>
          <Calculator readUrl syncUrl />
        </div>
      </Section>

      <Section tone="paper" labelledBy="table-title">
        <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading
              id="table-title"
              eyebrow="Fiyat tablosu"
              title="Daire boyama fiyatları"
              lede={`Duvar ve tavan, standart silinebilir Filli Boya, duvarlar iyi durumda. Aralık, duvarların durumuna göre değişen tamir payını gösterir. Permolit seçerseniz toplam yaklaşık %${permolitSaving} daha ekonomik olur.`}
            />
          </div>
          <div className="min-w-0 lg:col-span-8">
            {/* Mobil: kart listesi */}
            <ul className="divide-y divide-ink/10 rounded-2xl bg-white shadow-card sm:hidden">
              {rows.map((r) => (
                <li key={r.label} className="px-5 py-4">
                  <p className="flex items-baseline justify-between">
                    <Link href={`/fiyat-hesapla?oda=${encodeURIComponent(r.label)}`} className="text-[1.0625rem] font-semibold hover:text-brand">
                      {r.label}
                    </Link>
                    <span className="tabular text-sm text-ink-60">~{r.area} m² net</span>
                  </p>
                  <dl className="tabular mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
                    <dt className="text-ink-60">Boş daire</dt>
                    <dd className="text-right whitespace-nowrap">{range(r.bos)}</dd>
                    <dt className="text-ink-60">Eşyalı daire</dt>
                    <dd className="text-right font-semibold whitespace-nowrap">{range(r.esyali)}</dd>
                  </dl>
                </li>
              ))}
            </ul>
            {/* sm ve üstü: tablo */}
            <div className="hidden overflow-x-auto rounded-2xl bg-white shadow-card sm:block">
              <table className="w-full text-left text-[0.9875rem]">
                <caption className="sr-only">
                  Oda sayısına göre tahmini daire boyama fiyatları (<CurrentMonth />)
                </caption>
                <thead>
                  <tr className="border-b-2 border-ink text-[0.75rem] tracking-[0.12em] text-ink-60 uppercase">
                    <th scope="col" className="px-5 py-4 font-semibold">Daire</th>
                    <th scope="col" className="px-5 py-4 font-semibold">Net alan</th>
                    <th scope="col" className="px-5 py-4 font-semibold">Boş daire</th>
                    <th scope="col" className="px-5 py-4 font-semibold">Eşyalı daire</th>
                  </tr>
                </thead>
                <tbody className="tabular">
                  {rows.map((r) => (
                    <tr key={r.label} className="border-b border-ink/10 last:border-0">
                      <th scope="row" className="px-5 py-4 font-semibold">
                        <Link href={`/fiyat-hesapla?oda=${encodeURIComponent(r.label)}`} className="hover:text-brand">
                          {r.label}
                        </Link>
                      </th>
                      <td className="px-5 py-4 whitespace-nowrap text-ink-60">~{r.area} m²</td>
                      <td className="px-5 py-4 whitespace-nowrap">{range(r.bos)}</td>
                      <td className="px-5 py-4 font-semibold whitespace-nowrap">{range(r.esyali)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-ink-60">
              Tutarlar TL&apos;dir, malzeme ve işçilik dahildir. Kesin fiyat ücretsiz keşifte yazılı olarak verilir ve sonradan
              değişmez.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="white" labelledBy="how-title">
        <div className="container-x">
          <SectionHeading
            id="how-title"
            eyebrow="Şeffaf hesap"
            title="Fiyat nasıl hesaplanıyor?"
            lede="Gizli çarpan yok. Hesaplayıcı, keşifte kullandığımız mantığın aynısıyla çalışır."
          />
          <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                t: "Boyanacak alan",
                d: `Daire için duvar alanı, net taban alanının yaklaşık ${String(PRICING.wallFactor).replace(".", ",")} katıdır. Tavan, taban alanı kadardır.`,
              },
              {
                t: "Birim fiyat",
                d: `Boyanan m² başına 2 kat uygulama: duvarda ${PRICING.wall.iscilik} TL (sadece işçilik) ile ${PRICING.wall.premium} TL (premium) arası.`,
              },
              {
                t: "Marka ve koşullar",
                d: "Boya markası (Filli Boya ya da daha ekonomik Permolit) malzeme kalemini değiştirir. Eşya koruma, koyu renk değişimi, yüksek tavan ve duvar tamiri gibi ek emekler ayrı satır olarak eklenir.",
              },
              {
                t: "Aralık",
                d: "Duvarı görmeden tamir payını bilemeyiz. Bu yüzden tek rakam yerine dürüst bir aralık gösteriyoruz.",
              },
            ].map((s, i) => (
              <li key={s.t} className="reveal border-t-2 border-ink pt-5">
                <p aria-hidden="true" className="tabular text-sm font-semibold text-ink-40">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-[1.25rem] font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-ink-80">{s.d}</p>
              </li>
            ))}
          </ol>
          <Link href="/garanti" className="mt-10 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
            Sabit fiyat ve garanti koşulları <IconArrowRight size={18} />
          </Link>
        </div>
      </Section>

      <Section tone="paper" labelledBy="calc-faq">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading id="calc-faq" eyebrow="Sık sorulanlar" title="Fiyat hakkında" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </Section>

      <CtaBand title="Kesin fiyatı ücretsiz keşifte verelim." />
    </>
  );
}
