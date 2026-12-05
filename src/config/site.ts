/**
 * Tek kaynaktan yönetilen işletme bilgileri.
 * Telefon, WhatsApp, çalışma saatleri ve garanti metinleri buradan değiştirilir;
 * tüm sayfalar, yapısal veri (JSON-LD) ve dönüşüm butonları bu dosyayı okur.
 */
export const site = {
  name: "Boya Ustanız",
  legalName: "Boya Ustanız",
  domain: "boyaustaniz.com",
  url: "https://boyaustaniz.com",
  slogan: "Duvarınız usta işi olsun.",
  description:
    "İstanbul'da eşyalı ve boş daire, dış cephe, merdiven, ofis ve dükkan boyama. Ücretsiz keşif, yazılı sabit fiyat, işçilik garantisi ve temiz teslimat.",
  city: "İstanbul",
  phone: {
    display: "0535 589 20 71",
    e164: "+905355892071",
  },
  whatsapp: {
    number: "905355892071",
    defaultMessage:
      "Merhaba, boya badana için bilgi ve ücretsiz keşif randevusu almak istiyorum.",
  },
  email: "info.boyaustaniz@gmail.com",
  hours: {
    label: "Her gün 08:00 – 20:00",
    weekdays: "Pazartesi – Cumartesi 08:00 – 20:00",
    sunday: "Pazar 10:00 – 18:00",
    schema: [
      { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "20:00" },
      { days: ["Sunday"], opens: "10:00", closes: "18:00" },
    ],
  },
  /** Müşteriye verilen yazılı işçilik garantisinin süresi (ay). */
  guaranteeMonths: 24,
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  },
} as const;

export const telHref = `tel:${site.phone.e164}`;

/** Telefon butonlarındaki eylem çağrısı (numarayla birlikte gösterilir) */
export const callCta = {
  short: "Hemen arayın",
  long: "Ücretsiz keşif için hemen arayın",
} as const;

export function whatsappHref(message: string = site.whatsapp.defaultMessage): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}

export function absoluteUrl(path = "/"): string {
  if (path === "/" || path === "") return site.url;
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const guaranteeLabel = `${site.guaranteeMonths / 12} yıl yazılı işçilik garantisi`;
