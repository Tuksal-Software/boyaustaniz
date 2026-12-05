import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/section";
import { QuoteDocument, type QuoteSample } from "@/components/trust/quote-document";
import { IconArrowRight } from "@/components/icons";

type Item = { fear: string; answer: string };

/**
 * "Sözümüz" bölümü: müşterinin korkuları → somut cevaplar, yanında örnek yazılı teklif.
 */
export function PromiseSection({
  title,
  lede,
  items,
  quote,
  eyebrow = "Sözümüz",
  tone = "paper",
}: {
  title: string;
  lede?: string;
  items: readonly Item[];
  quote?: QuoteSample;
  eyebrow?: string;
  tone?: "paper" | "white";
}) {
  return (
    <Section tone={tone} labelledBy="promise-title">
      <div className="container-x grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionHeading id="promise-title" eyebrow={eyebrow} title={title} lede={lede} />
          <ol className="mt-10 border-t-2 border-ink">
            {items.map((it, i) => (
              <li key={it.fear} className="reveal grid gap-2 border-b border-ink/12 py-6 sm:grid-cols-[3rem_1fr] sm:gap-4">
                <span aria-hidden="true" className="tabular text-sm font-semibold text-ink-40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-[1.1875rem] leading-snug font-semibold text-ink-60">
                    <span className="sr-only">Endişe: </span>“{it.fear}”
                  </p>
                  <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink">
                    <span className="sr-only">Cevabımız: </span>
                    {it.answer}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/garanti" className="mt-8 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
            Garanti ve sabit fiyat koşullarını okuyun <IconArrowRight size={18} />
          </Link>
        </div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:pt-16">
            <QuoteDocument quote={quote} />
          </div>
        </div>
      </div>
    </Section>
  );
}
