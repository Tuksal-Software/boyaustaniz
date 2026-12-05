import { IconCheck, IconPriceLock, IconShield, IconSurvey } from "@/components/icons";
import { site } from "@/config/site";

export const BADGES = [
  {
    key: "fiyat",
    icon: IconPriceLock,
    title: "Sürpriz Maliyet Yok",
    text: "Yazılı teklif neyse, son ödeme o.",
  },
  {
    key: "kesif",
    icon: IconSurvey,
    title: "Ücretsiz Keşif",
    text: "Ölçü, renk ve fiyat yerinde, ücretsiz.",
  },
  {
    key: "garanti",
    icon: IconShield,
    title: "İş Garantisi",
    text: `${site.guaranteeMonths / 12} yıl yazılı işçilik garantisi.`,
  },
] as const;

/**
 * Açılış sayfalarındaki 3 güven rozeti: tek parça, zeminden ayrışan bir şerit.
 * `dark`: mavi/lacivert zemin üzerinde (beyaz şerit). Aksi halde açık zeminde (lacivert şerit).
 * `compact`: dar sütunlarda (sayfa başı yan alanı) daha sıkı yerleşim.
 */
export function TrustBadges({
  dark,
  compact,
  className = "",
}: {
  dark?: boolean;
  compact?: boolean;
  className?: string;
}) {
  // Zeminin tersi: mavi/lacivert üstünde beyaz, açık zeminde lacivert şerit
  const strip = dark
    ? "bg-white text-ink shadow-[0_24px_48px_-24px_rgb(5_12_40/0.7)]"
    : "bg-ink text-white shadow-[0_24px_48px_-28px_rgb(15_27_61/0.75)]";
  const seal = dark ? "bg-brand text-white" : "bg-tape text-ink";
  const check = dark ? "bg-tape text-ink ring-white" : "bg-brand text-white ring-ink";
  const muted = dark ? "text-ink-60" : "text-white/80";
  const divider = dark ? "divide-ink/10" : "divide-white/15";

  return (
    <div className={`relative overflow-hidden rounded-2xl ${strip} ${className}`}>
      {/* Maskeleme bandı vurgusu */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-tape" />
      <ul aria-label="Güvencelerimiz" className={`grid grid-cols-3 divide-x ${divider}`}>
        {BADGES.map(({ key, icon: Icon, title, text }) => (
          <li
            key={key}
            className={`flex flex-col items-center gap-2 px-1.5 pt-4 pb-3.5 text-center sm:gap-3 sm:px-4 sm:pt-5 sm:pb-4 ${
              compact ? "" : "sm:flex-row sm:items-start sm:text-left"
            }`}
          >
            <span className={`relative grid size-10 flex-none place-items-center rounded-full sm:size-12 [&>svg]:size-5 sm:[&>svg]:size-6 ${seal}`}>
              <Icon size={24} />
              <span
                aria-hidden="true"
                className={`absolute -right-1 -bottom-1 grid size-[1.125rem] place-items-center rounded-full ring-2 sm:size-5 ${check}`}
              >
                <IconCheck size={12} />
              </span>
            </span>
            <span className="min-w-0">
              <span className="block text-[0.8125rem] leading-tight font-bold tracking-tight sm:text-[1.0625rem]">{title}</span>
              <span className={`mt-1 block text-[0.6875rem] leading-snug sm:text-[0.8125rem] ${muted}`}>{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
