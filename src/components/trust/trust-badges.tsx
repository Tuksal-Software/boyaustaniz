import { IconPriceLock, IconShield, IconSurvey } from "@/components/icons";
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
 * Açılış sayfalarındaki 3 güven rozeti.
 * `dark`: mavi/lacivert zemin üzerinde kullanım.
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
  return (
    <ul
      aria-label="Güvencelerimiz"
      className={`grid grid-cols-3 gap-2 sm:gap-3 ${className}`}
    >
      {BADGES.map(({ key, icon: Icon, title, text }) => (
        <li
          key={key}
          className={`relative flex flex-col gap-1.5 rounded-xl p-2.5 sm:gap-3 sm:p-4 ${compact ? "sm:gap-2.5" : "sm:flex-row sm:items-start"} ${
            dark ? "bg-white/[0.08] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]" : "bg-white shadow-card"
          }`}
        >
          <span
            className={`grid size-8 flex-none place-items-center rounded-lg sm:size-10 [&>svg]:size-[1.125rem] sm:[&>svg]:size-[1.375rem] ${
              dark ? "bg-tape text-ink" : "bg-brand text-white"
            }`}
          >
            <Icon size={22} />
          </span>
          <span className="min-w-0">
            <span className={`block text-[0.8125rem] leading-tight font-semibold sm:text-[1rem] ${dark ? "text-white" : "text-ink"}`}>
              {title}
            </span>
            {!compact ? (
              <span className={`mt-1 hidden text-[0.8125rem] leading-snug sm:block ${dark ? "text-white/85" : "text-ink-60"}`}>
                {text}
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
