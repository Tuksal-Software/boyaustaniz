import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/section";
import { districtHref, districtNames } from "@/content/district-names";

export function DistrictsSection({
  title = "İstanbul'un 39 ilçesine geliyoruz.",
  lede = "Keşif her ilçede ücretsiz. İlçenizi seçin; bölgenize özel bilgileri ve sık sorulan soruları görün.",
  tone = "white",
}: {
  title?: string;
  lede?: string;
  tone?: "white" | "paper";
}) {
  const sides = [
    { key: "anadolu", label: "Anadolu Yakası" },
    { key: "avrupa", label: "Avrupa Yakası" },
  ] as const;
  return (
    <Section tone={tone} labelledBy="districts-title">
      <div className="container-x">
        <SectionHeading id="districts-title" eyebrow="Hizmet bölgeleri" title={title} lede={lede} />
        <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1.6fr]">
          {sides.map((side) => {
            const list = districtNames.filter((d) => d.side === side.key);
            return (
              <div key={side.key}>
                <h3 className="flex items-baseline justify-between border-b-2 border-ink pb-2.5 text-[1.0625rem] font-semibold">
                  {side.label}
                  <span className="tabular text-sm font-normal text-ink-40">{list.length} ilçe</span>
                </h3>
                <ul className={`mt-3 grid grid-cols-2 gap-x-4 ${side.key === "avrupa" ? "sm:grid-cols-3" : ""}`}>
                  {list.map((d) => (
                    <li key={d.slug}>
                      <Link
                        href={districtHref(d.slug)}
                        className="group flex min-h-11 items-center gap-2 border-b border-ink/8 text-[0.9875rem] text-ink-80 hover:text-brand"
                      >
                        <span aria-hidden="true" className="h-1.5 w-3 rounded-[2px] bg-tape transition-all group-hover:w-5" />
                        {d.name} boyacı
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
