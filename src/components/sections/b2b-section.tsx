import Link from "next/link";
import { Section, SectionHeading } from "@/components/ui/section";
import { IconArrowRight, IconCalendar, IconInvoice, IconMoon, IconOffice } from "@/components/icons";
import { serviceHref, servicesIn } from "@/content/catalog";
import { PhotoFrame } from "@/components/ui/photo-frame";
import { b2bPhoto } from "@/content/photos";

export const B2B_POINTS = [
  {
    icon: IconMoon,
    title: "Mesai dışı ve hafta sonu",
    text: "Akşam kapanıştan sonra, gece ya da hafta sonu çalışırız. Sabah açtığınızda iş yeriniz hazırdır.",
  },
  {
    icon: IconInvoice,
    title: "Faturalı ve sözleşmeli",
    text: "Kurumsal faturalı hizmet, istenirse kapsam ve teslim tarihli sözleşme. Muhasebeniz rahat eder.",
  },
  {
    icon: IconCalendar,
    title: "Etaplı çalışma",
    text: "Büyük alanları bölüm bölüm boyarız; ekipleriniz ve müşterileriniz işin içinden geçmek zorunda kalmaz.",
  },
  {
    icon: IconOffice,
    title: "Tek muhatap",
    text: "Keşiften teslime kadar aynı sorumlu kişiyle konuşursunuz. Günlük ilerleme bilgisi verilir.",
  },
] as const;

export function B2BSection({ compact }: { compact?: boolean }) {
  return (
    <Section tone="brand" labelledBy="b2b-title">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            id="b2b-title"
            eyebrow="Ofis, mağaza, kafe"
            title="İş yerinizi kapatmadan boyuyoruz."
            lede="Kurumsal müşterilerimiz için çalışma saatlerini işinize göre ayarlıyor, her işi faturalı ve sözleşmeli yapıyoruz."
            dark
          />
          {!compact ? (
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {servicesIn("is-yeri-boyama").map((s) => (
                <li key={s.slug}>
                  <Link href={serviceHref(s)} className="btn btn-ghost-light btn-sm">
                    {s.shortName} <IconArrowRight size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <PhotoFrame
            photo={b2bPhoto}
            sizes="(min-width: 1280px) 30rem, (min-width: 1024px) 38vw, (min-width: 640px) 36rem, 100vw"
            aspect="aspect-[16/10]"
            className="mt-8 max-w-xl"
          />
        </div>
        <ul className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-7 lg:self-center">
          {B2B_POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="reveal rounded-2xl bg-white p-6 text-ink">
              <span className="grid size-11 place-items-center rounded-xl bg-tape">
                <Icon size={24} />
              </span>
              <h3 className="mt-4 text-[1.1875rem] font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-60">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
