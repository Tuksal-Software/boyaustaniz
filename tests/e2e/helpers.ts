import type { Page } from "@playwright/test";

/** Sayfadaki konsol hatalarını toplar */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

export const KEY_PAGES = [
  "/",
  "/hizmetler",
  "/ev-boyama",
  "/ev-boyama/esyali-daire-boyama",
  "/ev-boyama/mutfak-dolabi-boyama",
  "/bina-boyama/dis-cephe-boyama",
  "/is-yeri-boyama/ofis-boyama",
  "/fiyat-hesapla",
  "/ucretsiz-kesif",
  "/renk-kartelasi",
  "/renk-dene",
  "/istanbul-boyaci",
  "/kadikoy-boyaci",
  "/kadikoy-caferaga-boyaci",
  "/garanti",
  "/nasil-calisiyoruz",
  "/sss",
  "/iletisim",
  "/kvkk",
  "/cerez-politikasi",
];
