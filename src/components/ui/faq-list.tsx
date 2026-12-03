import { IconPlus } from "@/components/icons";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/jsonld";

export type QA = { q: string; a: string };

/** JavaScript gerektirmeyen akordeon SSS listesi + FAQPage yapısal verisi */
export function FaqList({
  items,
  schema = true,
  dark,
  group = "sss",
}: {
  items: QA[];
  schema?: boolean;
  dark?: boolean;
  /** Aynı anda tek maddenin açık kaldığı akordeon grubu */
  group?: string;
}) {
  return (
    <>
      <div className={`divide-y border-y ${dark ? "divide-white/15 border-white/15" : "divide-ink/12 border-ink/12"}`}>
        {items.map((f, i) => (
          <details key={f.q} className="group" name={group} open={i === 0}>
            <summary className="flex min-h-16 items-center justify-between gap-6 py-5 text-left text-[1.0625rem] font-semibold sm:text-[1.1875rem]">
              <span>{f.q}</span>
              <span
                className={`grid size-9 flex-none place-items-center rounded-lg transition-colors duration-300 [&>svg]:transition-transform [&>svg]:duration-300 group-open:[&>svg]:rotate-45 ${
                  dark ? "bg-white/10 group-open:bg-tape group-open:text-ink" : "bg-ink/5 group-open:bg-tape"
                }`}
              >
                <IconPlus size={20} />
              </span>
            </summary>
            <div className={`max-w-3xl pr-12 pb-6 text-[1rem] leading-relaxed ${dark ? "text-white/75" : "text-ink-60"}`}>
              {f.a}
            </div>
          </details>
        ))}
      </div>
      {schema ? <JsonLd data={faqJsonLd(items)} /> : null}
    </>
  );
}
