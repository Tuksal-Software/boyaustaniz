import { expect, test } from "@playwright/test";

test.describe("renk kartelası", () => {
  test("ana renk seçilince tonlar açılıyor, renk WhatsApp'a gidiyor", async ({ page, isMobile }) => {
    await page.goto("/renk-kartelasi");
    await page.getByRole("button", { name: /^Mavi/ }).click();
    await expect(page.getByRole("heading", { name: "Mavi tonları" })).toBeVisible();
    await expect(page).toHaveURL(/#filli-ic-mavi$/);
    const first = page.locator("#kartela-panel ul").last().getByRole("button").first();
    const name = (await first.locator("span.truncate").innerText()).trim();
    await first.click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    const link = page.locator(isMobile ? 'a[data-placement="color-sheet"]' : 'a[data-placement="color-panel"]');
    await expect(link).toBeVisible();
    const href = decodeURIComponent((await link.getAttribute("href"))!);
    expect(href).toContain(name);
    expect(href).toMatch(/#[0-9A-F]{6}/);
  });

  test("doğrudan bağlantı ilgili aileyi açıyor", async ({ page }) => {
    await page.goto("/renk-kartelasi#filli-ic-yesil");
    await expect(page.getByRole("heading", { name: "Yeşil tonları" })).toBeVisible();
  });

  test("dış cephe kartelasına geçiliyor ve arama çalışıyor", async ({ page }) => {
    await page.goto("/renk-kartelasi");
    await page.getByRole("tab", { name: /Dış cephe/ }).first().click();
    await expect(page.getByPlaceholder(/522 renk/)).toBeVisible();
    await page.getByRole("tab", { name: /İç cephe/ }).first().click();
    await page.getByPlaceholder(/renk içinde ara/).fill("ipeksi");
    await expect(page.getByRole("heading", { name: /“ipeksi” için \d+ renk/ })).toBeVisible();
  });
});
