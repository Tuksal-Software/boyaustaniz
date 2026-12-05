/**
 * "Aralık 2026" gibi ay etiketleri.
 *
 * Fiyat kartındaki ay etiketi her ay kendiliğinden güncellenir: tarayıcıda o anki ay
 * (İstanbul saatiyle) gösterilir. Sunucuda önceden üretilen HTML'de ise derleme ayı yazar
 * (next.config.ts → NEXT_PUBLIC_BUILD_MONTH); JavaScript yüklenince güncel aya geçer.
 */
export const TR_MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;

/** monthIndex: 0 = Ocak */
export function monthLabel(year: number, monthIndex: number): string {
  return `${TR_MONTHS[monthIndex]} ${year}`;
}

/** "2026-12" → "Aralık 2026"; geçersizse null */
export function labelFromIso(iso: string | undefined): string | null {
  const m = /^(\d{4})-(\d{2})$/.exec(iso ?? "");
  if (!m) return null;
  const month = Number(m[2]) - 1;
  if (month < 0 || month > 11) return null;
  return monthLabel(Number(m[1]), month);
}

/** Verilen anın İstanbul saatine göre yıl-ay değeri ("2026-12") */
export function istanbulMonthIso(date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit" }).formatToParts(date);
    const y = parts.find((p) => p.type === "year")?.value;
    const mo = parts.find((p) => p.type === "month")?.value;
    if (y && mo) return `${y}-${mo}`;
  } catch {
    /* Intl saat dilimi desteklenmiyorsa aşağıdaki yedek hesap */
  }
  // Türkiye 2016'dan beri sürekli UTC+3
  const t = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Derleme ayı (sunucuda üretilen HTML için). Tanımsızsa null. */
export function buildMonthLabel(): string | null {
  return labelFromIso(process.env.NEXT_PUBLIC_BUILD_MONTH);
}

/** Derleme yılı (sayfa başlıkları gibi sunucuda sabit kalan metinler için) */
export function buildYear(): string {
  return (process.env.NEXT_PUBLIC_BUILD_MONTH ?? "").slice(0, 4) || "2026";
}
