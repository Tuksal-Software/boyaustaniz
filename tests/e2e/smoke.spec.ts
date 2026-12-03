import { expect, test } from "@playwright/test";
import { KEY_PAGES, collectErrors } from "./helpers";

for (const path of KEY_PAGES) {
  test(`açılıyor ve temel öğeler yerinde: ${path}`, async ({ page }) => {
    const errors = collectErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Boya Ustanız/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toMatch(/^https:\/\/boyaustaniz\.com/);
    expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
    expect(await page.locator("html").getAttribute("lang")).toBe("tr");
    // Her sayfada arama ve WhatsApp bağlantısı
    expect(await page.locator('a[href^="tel:+90"]').count()).toBeGreaterThan(0);
    expect(await page.locator('a[href^="https://wa.me/90"]').count()).toBeGreaterThan(0);
    // Yapısal veriler geçerli JSON
    for (const s of await page.locator('script[type="application/ld+json"]').allTextContents()) {
      expect(() => JSON.parse(s)).not.toThrow();
    }
    // Yatay taşma yok (özellikle mobilde)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "yatay taşma (px)").toBeLessThanOrEqual(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("bilinmeyen adres 404 döner", async ({ page }) => {
  for (const path of ["/olmayan-sayfa", "/kadikoy-olmayan-mahalle-boyaci", "/ev-boyama/olmayan-hizmet", "/ev-boyama/ofis-boyama"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bu duvar burada değil");
  }
});
