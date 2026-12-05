import { expect, test } from "@playwright/test";

const PAGES = ["/", "/ev-boyama/daire-boyama", "/kadikoy-boyaci", "/renk-kartelasi", "/sss"];

test.describe("sabit arama ve WhatsApp düğmeleri", () => {
  for (const path of PAGES) {
    test(`kaydırırken görünür kalıyor: ${path}`, async ({ page, isMobile }) => {
      await page.goto(path);
      // İçeriğin ortası (masaüstünde yüzen ikili form ve alt bilgi üstünde bilerek gizlenir; ayrı testte)
      await page.mouse.wheel(0, 1200);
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

  test("masaüstünde yüzen düğmeler formun ve alt bilginin üstünü kapatmıyor", async ({ page, isMobile }) => {
    test.skip(isMobile, "yüzen ikili yalnızca masaüstünde");
    const floating = page.locator("nav[aria-label='Hızlı iletişim'][class*='lg:flex']");
    await page.goto("/fiyat-hesapla");
    await expect(floating).toBeVisible();
    // Devam formunun KVKK satırı düğmelerin hizasına gelince gizlenir
    await page.getByRole("button", { name: /Kesin fiyat için ücretsiz keşif/ }).first().click();
    const kvkk = page.locator("form").getByText(/aydınlatma metnini/).first();
    await kvkk.waitFor();
    const box = (await floating.boundingBox())!;
    await kvkk.evaluate((el, y) => window.scrollBy(0, el.getBoundingClientRect().top - y), box.y + box.height / 2);
    await expect(floating).toBeHidden();
    // Form ekrandan çıkınca geri gelir
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(floating).toBeVisible();
    // Sayfa sonunda alt bilgideki iletişim bağlantılarını kapatmaz
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(floating).toBeHidden();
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
        // textContent: masaüstündeki yüzen ikili form üstünde gizlenebilir, innerText o an boş döner
        const label = ((await a.getAttribute("aria-label")) ?? (await a.textContent()) ?? "").replace(/\s+/g, " ");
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

  test("mobil alt çubuk 'Hemen ara · Ücretsiz keşif' gösteriyor", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobil alt çubuk");
    await page.goto("/");
    const call = page.getByRole("navigation", { name: "Hızlı iletişim" }).locator('a[href^="tel:"]');
    await expect(call).toContainText("Hemen ara");
    await expect(call).toContainText("Ücretsiz keşif");
  });
});
