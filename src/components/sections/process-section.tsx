import { Section, SectionHeading } from "@/components/ui/section";

export function ProcessSection({
  title = "İlk telefondan temiz teslime.",
  lede,
  steps,
  eyebrow = "Nasıl çalışıyoruz",
  tone = "white",
  duration,
}: {
  title?: string;
  lede?: string;
  steps: readonly { title: string; text: string }[];
  eyebrow?: string;
  tone?: "white" | "paper";
  duration?: string;
}) {
  return (
    <Section tone={tone} labelledBy="process-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading id="process-title" eyebrow={eyebrow} title={title} lede={lede} />
          {duration ? (
            <p className="max-w-sm rounded-xl bg-paper p-4 text-[0.9375rem] leading-snug text-ink-80 lg:mb-1">
              <span className="block text-xs font-semibold tracking-[0.14em] text-ink-40 uppercase">Tipik süre</span>
              {duration}
            </p>
          ) : null}
        </div>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-5 md:gap-5">
          <span aria-hidden="true" className="absolute top-[1.375rem] right-0 left-0 hidden h-[3px] rounded bg-[repeating-linear-gradient(90deg,var(--color-tape)_0_44px,transparent_44px_54px)] md:block" />
          {steps.map((s, i) => (
            <li key={s.title} className="reveal relative grid grid-cols-[2.75rem_1fr] gap-4 md:block">
              <span className="tabular relative z-10 grid size-11 place-items-center rounded-xl bg-ink text-[0.9375rem] font-semibold text-white">
                {i + 1}
              </span>
              <div className="md:mt-5">
                <h3 className="text-[1.125rem] leading-snug font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-60">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
