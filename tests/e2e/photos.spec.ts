import { expect, test, type Page } from "@playwright/test";
import { collectErrors } from "./helpers";

/** Sayfayı baştan sona kaydırır ki tembel yüklenen görseller insin; sonra hepsinin yüklenmesini bekler */
async function loadAllImages(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  // Gizli kopyalar (ör. yalnız masaüstünde görünen) tembel yüklendiği için hiç inmez; yalnız görünenler beklenir
  await page.waitForFunction(() => [...document.images].filter((i) => i.getClientRects().length > 0).every((i) => i.complete), null, {
    timeout: 15_000,
  });
}

/** next/image adresinden (/_next/image?url=/_next/static/media/<ad>.<hash>.jpg) kaynak dosyanın adı */
function photoName(src: string) {
  return decodeURIComponent(src).match(/\/_next\/static\/media\/([a-z-]+)\.[^/]+\.jpg/)?.[1];
}

/** Görünen görsellerden yüklenemeyen (bozuk) yok */
async function brokenImages(page: Page) {
  return page.evaluate(() =>
    [...document.images].filter((i) => i.getClientRects().length > 0 && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
  );
}

test("ana sayfa: her hizmet kartında ve koruma adımında konuya özel fotoğraf var", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await loadAllImages(page);

  // 9 hizmet kartı, her birinin kendi fotoğrafı (aynı dosya iki kartta kullanılmaz)
  const cardPhotos = page.locator("#hizmetler a img");
  await expect(cardPhotos).toHaveCount(9);
  const srcs = await cardPhotos.evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLImageElement).src)));
  const files = srcs.map(photoName);
  expect(files.every(Boolean), srcs.join("\n")).toBe(true);
  expect(new Set(files).size).toBe(9);
  // Kart fotoğrafı süs: kartın adı başlıktan okunur, ekran okuyucu iki kez duymaz
  for (const alt of await cardPhotos.evaluateAll((els) => els.map((e) => e.getAttribute("alt")))) expect(alt).toBe("");

  // Koruma adımlarının her biri açıklamalı fotoğraflı
  const protection = page.locator("section[aria-labelledby=protection-title] li img");
  await expect(protection).toHaveCount(4);
  for (const alt of await protection.evaluateAll((els) => els.map((e) => e.getAttribute("alt")))) expect(alt?.length).toBeGreaterThan(10);

  // Kurumsal bölümde fotoğraf
  await expect(page.locator("section[aria-labelledby=b2b-title] img")).toHaveCount(1);

  expect(await brokenImages(page)).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

const PAGES: { path: string; file: string; alt: RegExp }[] = [
  { path: "/ev-boyama/daire-boyama", file: "daire-boyama", alt: /boya ustası/i },
  { path: "/ev-boyama/mutfak-dolabi-boyama", file: "mutfak-dolabi-boyama", alt: /mutfak dolabı/i },
  { path: "/bina-boyama/dis-cephe-boyama", file: "dis-cephe-boyama", alt: /cephe/i },
  { path: "/is-yeri-boyama/kafe-restoran-boyama", file: "kafe-restoran-boyama", alt: /kafe/i },
  { path: "/bina-boyama", file: "bina-boyama", alt: /bina duvarını/i },
  { path: "/ucretsiz-kesif", file: "kesif", alt: /ölçü/i },
];

for (const { path, file, alt } of PAGES) {
  test(`konuya özel fotoğraf yükleniyor: ${path}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await loadAllImages(page);
    const photo = page.getByRole("img", { name: alt }).filter({ visible: true }).first();
    await expect(photo).toBeVisible();
    expect(photoName((await photo.getAttribute("src")) ?? "")).toBe(file);
    expect(await photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await brokenImages(page)).toEqual([]);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}
