import { servicesCatalog, categoriesCatalog } from "@/content/catalog";
import { site } from "@/config/site";

/**
 * Bulunulan sayfaya göre WhatsApp karşılama mesajı üretir.
 * Böylece müşteri hangi hizmetten yazdığını tekrar anlatmak zorunda kalmaz.
 */
export function whatsappMessageForPath(pathname: string, districtName?: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const service = servicesCatalog.find((s) => parts.includes(s.slug));
  if (service) {
    return `Merhaba, ${service.name.toLocaleLowerCase("tr-TR")} için ücretsiz keşif ve fiyat almak istiyorum.`;
  }
  const category = categoriesCatalog.find((c) => parts[0] === c.slug);
  if (category) {
    return `Merhaba, ${category.name.toLocaleLowerCase("tr-TR")} için ücretsiz keşif ve fiyat almak istiyorum.`;
  }
  if (districtName && parts[0]?.endsWith("-boyaci")) {
    return `Merhaba, ${districtName} bölgesinde boya badana için ücretsiz keşif ve fiyat almak istiyorum.`;
  }
  if (parts[0] === "renk-kartelasi" || parts[0] === "renk-dene") {
    return "Merhaba, renk seçimi konusunda yardım ve fiyat almak istiyorum.";
  }
  return site.whatsapp.defaultMessage;
}
