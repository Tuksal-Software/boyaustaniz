import { Section, SectionHeading } from "@/components/ui/section";
import { IconBroom, IconSheet, IconTape, IconWall } from "@/components/icons";

const ICONS = [IconSheet, IconWall, IconTape, IconBroom];

export function ProtectionSection({
  title = "Önce koruma. Sonra boya.",
  lede = "Boyacıdan en çok korkulan şey kir ve dağınıklıktır. Bu yüzden fırçaya dokunmadan önce evi koruma altına alıyoruz.",
  steps,
}: {
  title?: string;
  lede?: string;
  steps: readonly { title: string; text: string }[];
}) {
  return (
    <Section tone="ink" labelledBy="protection-title" className="overflow-hidden">
      <div className="container-x">
        <SectionHeading id="protection-title" eyebrow="Temiz çalışma" title={title} lede={lede} dark />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li key={s.title} className="reveal relative flex flex-col rounded-2xl bg-white/[0.06] p-6 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-xl bg-tape text-ink">
                    <Icon size={26} />
                  </span>
                  {/* Dekoratif sıra numarası: sözde öğe olarak çizilir (okunacak metin değildir) */}
                  <span
                    aria-hidden="true"
                    data-n={String(i + 1).padStart(2, "0")}
                    className="tabular text-[2.5rem] leading-none font-bold text-white/10 before:content-[attr(data-n)]"
                  />
                </div>
                <h3 className="mt-6 text-[1.25rem] font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-[0.9875rem] leading-relaxed text-white/70">{s.text}</p>
              </li>
            );
          })}
        </ol>
        {/* Bant şeridi */}
        <div aria-hidden="true" className="reveal-tape mt-14 flex gap-3">
          <span className="h-4 flex-[3] rounded-[4px] bg-tape" />
          <span className="h-4 flex-[2] rounded-[4px] bg-tape" />
          <span className="h-4 flex-1 rounded-[4px] bg-tape" />
        </div>
      </div>
    </Section>
  );
}
