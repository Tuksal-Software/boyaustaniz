import { expect, test } from "@playwright/test";

const PAGES = ["/", "/ev-boyama/daire-boyama", "/kadikoy-boyaci", "/renk-kartelasi", "/sss"];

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

test.describe("telefon düğmeleri eylem çağrısı içeriyor", () => {
  // Yalnızca numara yazan telefon düğmesi kalmasın: her görünür tel: bağlantısında "ara" çağrısı olsun
  for (const path of ["/", "/ucretsiz-kesif", "/iletisim", "/ev-boyama/daire-boyama", "/fiyat-hesapla"]) {
    test(`görünür tüm telefon bağlantıları 'ara' diyor: ${path}`, async ({ page }) => {
      await page.goto(path);
      const links = page.locator('a[href^="tel:"]');
      const count = await links.count();
      expect(count).toBeGreaterThan(0);
      let visible = 0;
      for (let i = 0; i < count; i++) {
        const a = links.nth(i);
        if (!(await a.isVisible())) continue;
        visible++;
        const label = ((await a.getAttribute("aria-label")) ?? (await a.innerText())).replace(/\s+/g, " ");
        const isBareNumber = /^\+?[\d\s()]+$/.test(label.trim());
        // Mobil menüdeki büyük numara, hemen üstündeki "hemen arayın" çağrısıyla birlikte gösterilir
        if (isBareNumber) continue;
        expect(label, `tel bağlantısı: ${label}`).toMatch(/ara/i);
      }
      expect(visible).toBeGreaterThan(0);
    });
  }

  test("masaüstü sabit arama düğmesi çağrı + numara gösteriyor", async ({ page, isMobile }) => {
    test.skip(isMobile, "masaüstü düğmesi");
    await page.goto("/");
    const call = page.getByRole("navigation", { name: "Hızlı iletişim" }).locator('a[href^="tel:"]');
    await expect(call).toContainText("Ücretsiz keşif için hemen arayın");
    await expect(call).toContainText("0535 589 20 71");
    await expect(page.locator('header a[data-placement="header"][href^="tel:"]')).toContainText("Hemen arayın");
  });

  test("mobil alt çubuk 'Hemen Ara · Ücretsiz keşif' gösteriyor", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobil alt çubuk");
    await page.goto("/");
    const call = page.getByRole("navigation", { name: "Hızlı iletişim" }).locator('a[href^="tel:"]');
    await expect(call).toContainText("Hemen Ara");
    await expect(call).toContainText("Ücretsiz keşif");
  });
});
