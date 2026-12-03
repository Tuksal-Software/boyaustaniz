import { expect, test } from "@playwright/test";

const PAGES = ["/", "/ev-boyama/bos-daire-boyama", "/kadikoy-boyaci", "/renk-kartelasi", "/sss"];

test.describe("sabit arama ve WhatsApp düğmeleri", () => {
  for (const path of PAGES) {
    test(`kaydırırken görünür kalıyor: ${path}`, async ({ page, isMobile }) => {
      await page.goto(path);
      await page.mouse.wheel(0, 2500);
      await page.waitForTimeout(200);
      const dock = page.getByRole("navigation", { name: "Hızlı iletişim" });
      await expect(dock).toBeVisible();
      const call = dock.locator('a[href^="tel:"]');
      const wa = dock.locator('a[href^="https://wa.me/"]');
      await expect(call).toBeVisible();
      await expect(wa).toBeVisible();
      if (isMobile) {
        const box = await dock.boundingBox();
        const vh = page.viewportSize()!.height;
        expect(box!.y + box!.height).toBeGreaterThan(vh - 4);
      }
    });
  }

  test("WhatsApp mesajı sayfaya göre değişiyor", async ({ page }) => {
    await page.goto("/kadikoy-boyaci");
    const href = await page.getByRole("navigation", { name: "Hızlı iletişim" }).locator('a[href^="https://wa.me/"]').getAttribute("href");
    expect(decodeURIComponent(href!)).toContain("Kadıköy");
  });

  test("tıklamalar dataLayer'a yazılıyor", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      document.addEventListener("click", (e) => e.preventDefault(), { capture: false });
    });
    await page.getByRole("navigation", { name: "Hızlı iletişim" }).locator('a[href^="tel:"]').click();
    const events = await page.evaluate(() => ((window as unknown as { dataLayer?: { event: string }[] }).dataLayer ?? []).map((e) => e.event));
    expect(events).toContain("phone_click");
  });
});
