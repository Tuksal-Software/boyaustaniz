import { IconBroom, IconCheck, IconClock, IconInvoice, IconMoon, IconSheet, IconTape } from "@/components/icons";

const ICONS = [IconTape, IconSheet, IconBroom];

/** Madde metnine göre uygun ikon (hizmetlere özel koruma maddeleri için) */
function iconFor(text: string, i: number) {
  const t = text.toLocaleLowerCase("tr-TR");
  if (/bant|maske/.test(t)) return IconTape;
  if (/örtü|hışır|naylon|sar/.test(t)) return IconSheet;
  if (/temiz|süpür|silin|toz/.test(t)) return IconBroom;
  if (/fatura|sözleşme/.test(t)) return IconInvoice;
  if (/gece|mesai|hafta sonu|akşam/.test(t)) return IconMoon;
  if (/gün|saat|süre/.test(t)) return IconClock;
  return ICONS[i] ?? IconCheck;
}

export const DEFAULT_PROTECTION: [string, string, string] = [
  "Kenarlar maskeleme bandıyla",
  "Eşyalar hışır örtüyle sarılır",
  "Temiz teslimat, silinmiş zemin",
];

/**
 * İlk ekrandaki koruma vurgusu: maskeleme · hışır örtü · temiz teslimat.
 */
export const SHORT_PROTECTION = ["Maskeleme bandı", "Hışır örtü", "Temiz teslimat"] as const;

export function ProtectionPoints({
  items = DEFAULT_PROTECTION,
  dark,
  className = "",
  compactOnMobile,
}: {
  items?: readonly [string, string, string] | readonly string[];
  dark?: boolean;
  className?: string;
  /** Mobilde 3 sütunlu kısa etiketli kutular */
  compactOnMobile?: boolean;
}) {
  if (compactOnMobile) {
    return (
      <>
        <ul aria-label="Eşya ve temizlik güvencesi" className={`grid grid-cols-3 gap-2 sm:hidden ${className}`}>
          {SHORT_PROTECTION.map((t, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={t}
                className={`flex flex-col items-start gap-1.5 rounded-lg p-2.5 text-[0.8125rem] leading-tight font-semibold ${
                  dark ? "bg-ink/35 text-white" : "bg-ink/[0.06] text-ink"
                }`}
              >
                <Icon size={20} className={dark ? "text-tape" : "text-brand"} />
                {t}
              </li>
            );
          })}
        </ul>
        <div className="hidden sm:block">
          <ProtectionPoints items={items} dark={dark} className={className} />
        </div>
      </>
    );
  }
  return (
    <ul aria-label="Eşya ve temizlik güvencesi" className={`flex flex-wrap gap-2 ${className}`}>
      {items.slice(0, 3).map((t, i) => {
        const Icon = iconFor(t, i);
        return (
          <li
            key={t}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg py-1.5 pr-3 pl-2 text-[0.875rem] font-medium sm:text-[0.9375rem] ${
              dark ? "bg-ink/35 text-white" : "bg-ink/[0.06] text-ink"
            }`}
          >
            <Icon size={18} className={dark ? "text-tape" : "text-brand"} />
            {t}
          </li>
        );
      })}
    </ul>
  );
}
