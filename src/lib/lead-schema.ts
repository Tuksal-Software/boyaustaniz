import { z } from "zod";
import { SERVICE_SLUGS } from "@/content/catalog";
import { districtNames } from "@/content/district-names";

/** Türkiye telefon numarasını "0XXX XXX XX XX" biçimine getirir; geçersizse null. */
export function normalizePhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("90") && d.length === 12) d = d.slice(2);
  if (d.length === 10 && !d.startsWith("0")) d = `0${d}`;
  if (d.length !== 11 || !d.startsWith("0")) return null;
  // Alan kodu 2-5 ile başlamalı (sabit hat 2-4, mobil 5)
  if (!/^0[2-5]/.test(d)) return null;
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9, 11)}`;
}

/** Kullanıcı yazarken numarayı gruplar (imleç dostu, yalnızca rakam ve boşluk) */
export function formatPhoneInput(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("90") && d.length > 10) d = d.slice(2);
  if (d.length > 0 && !d.startsWith("0")) d = `0${d}`;
  d = d.slice(0, 11);
  const parts = [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean);
  return parts.join(" ");
}

const districtSlugs = districtNames.map((d) => d.slug);
const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .union([z.enum(values), z.literal("")])
    .optional()
    .transform((v) => (v ? v : undefined));
const requiredEnum = <T extends readonly [string, ...string[]]>(values: T, message: string) => z.enum(values, { error: message });

/** Daire / ev boyamada evin durumu (eşyalı ya da boş) */
export const FURNISHED_OPTIONS = [
  { value: "esyali", label: "Eşyalı" },
  { value: "bos", label: "Boş" },
] as const;

export const WHEN_OPTIONS = [
  { value: "hafta-ici", label: "Hafta içi" },
  { value: "hafta-sonu", label: "Hafta sonu" },
  { value: "fark-etmez", label: "Fark etmez" },
] as const;

/** Alan hata metinleri (istemci ve sunucu aynı metni gösterir) */
export const LEAD_MESSAGES = {
  name: "Adınızı yazın.",
  phone: "Geçerli bir telefon numarası yazın (05xx xxx xx xx).",
  service: "Hangi işi yaptırmak istediğinizi seçin.",
  district: "İlçenizi seçin.",
  furnished: "Daireniz eşyalı mı, boş mu? Birini seçin.",
  when: "Keşif için uygun zamanı seçin.",
  consent: "Devam etmek için aydınlatma metnini onaylayın.",
} as const;

export const leadSchema = z
  .object({
  name: z
    .string({ error: LEAD_MESSAGES.name })
    .trim()
    .min(2, LEAD_MESSAGES.name)
    .max(80, "Ad en fazla 80 karakter olabilir."),
  phone: z
    .string({ error: "Telefon numaranızı yazın." })
    .transform((v, ctx) => {
      const n = normalizePhone(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: LEAD_MESSAGES.phone });
        return z.NEVER;
      }
      return n;
    }),
  // Formdaki tüm kutular ve seçimler zorunlu; yalnızca not isteğe bağlı
  district: requiredEnum(districtSlugs as [string, ...string[]], LEAD_MESSAGES.district),
  service: requiredEnum(SERVICE_SLUGS, LEAD_MESSAGES.service),
  when: requiredEnum(["hafta-ici", "hafta-sonu", "fark-etmez"] as const, LEAD_MESSAGES.when),
  furnished: optionalEnum(["esyali", "bos"] as const),
  // Tarayıcı satır sonlarını gönderirken \r\n yapar (kutuda 1, gönderimde 2 karakter); sınır kutudakiyle aynı sayılsın
  note: z
    .preprocess((v) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n") : v), z.string().trim().max(1000, "Not en fazla 1000 karakter olabilir."))
    .optional()
    .default(""),
  estimate: z.string().trim().max(600).optional().default(""),
  consent: z.literal("on", { error: LEAD_MESSAGES.consent }),
  /** Bal küpü: gerçek kullanıcılar bu alanı görmez */
  website: z.string().max(0).optional().default(""),
  })
  .superRefine((v, ctx) => {
    // Daire / ev boyamada eşyalı mı boş mu olduğu seçilmeli
    if (v.service === "daire-boyama" && !v.furnished) {
      ctx.addIssue({ code: "custom", path: ["furnished"], message: LEAD_MESSAGES.furnished });
    }
  });

export type Lead = z.infer<typeof leadSchema>;

export type LeadFieldErrors = Partial<Record<"name" | "phone" | "district" | "service" | "when" | "furnished" | "note" | "consent", string>>;

export type LeadState =
  | { status: "idle" }
  | { status: "invalid"; errors: LeadFieldErrors; values: Record<string, string> }
  | { status: "ok"; ref: string; name: string }
  | { status: "error"; message: string; whatsappText: string };
