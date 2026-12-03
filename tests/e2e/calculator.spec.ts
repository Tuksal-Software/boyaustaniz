import { expect, test, type Page } from "@playwright/test";

const price = (page: Page) => page.getByRole("complementary", { name: "Tahmini fiyat" }).locator("[aria-live]").first();

test.describe("fiyat hesaplayıcı", () => {
  test("oda sayısı değişince fiyat ve adres güncelleniyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    const before = await price(page).innerText();
    await page.getByRole("group", { name: "Oda sayısı" }).getByRole("button", { name: "4+1" }).click();
    await expect(price(page)).not.toHaveText(before);
    await expect(page).toHaveURL(/area=150/);
    expect(await price(page).innerText()).toMatch(/\d{2}\.\d{3}\s*–\s*\d{2}\.\d{3}\s*TL/);
  });

  test("paylaşılan bağlantı aynı hesabı açıyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla?oda=3%2B1");
    await expect(page.getByRole("group", { name: "Oda sayısı" }).getByRole("button", { name: "3+1" })).toHaveAttribute("aria-pressed", "true");
  });

  test("hizmet değişince alanlar değişiyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    await page.getByRole("radio", { name: "Dış cephe" }).check({ force: true });
    await expect(page).toHaveURL(/hizmet=dis-cephe-boyama/);
    await expect(page.getByRole("spinbutton", { name: /Kat sayısı/ })).toBeVisible();
  });

  test("eşyalı seçeneği kapatılınca fiyat düşüyor", async ({ page }) => {
    await page.goto("/ev-boyama/esyali-daire-boyama");
    const calc = page.locator("#fiyat");
    await calc.scrollIntoViewIfNeeded();
    const toNum = (t: string) => Number(t.split("–")[0].replace(/\D/g, ""));
    const before = toNum(await calc.getByRole("complementary", { name: "Tahmini fiyat" }).locator("[aria-live]").first().innerText());
    await calc.getByRole("switch", { name: /Ev eşyalı/ }).click({ force: true });
    await expect
      .poll(async () => toNum(await calc.getByRole("complementary", { name: "Tahmini fiyat" }).locator("[aria-live]").first().innerText()))
      .toBeLessThan(before);
  });

  test("'fiyatı sabitle' keşif formunu açıyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    await page.getByRole("button", { name: /Bu fiyatı sabitle/ }).click();
    await expect(page.getByLabel("Adınız")).toBeVisible();
    await expect(page.getByLabel("Adınız")).toBeInViewport();
  });

  test("hızlı fiyat kartı ayrıntılı hesaba taşıyor", async ({ page }) => {
    await page.goto("/");
    const quick = page.getByText("Hızlı fiyat").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
    await quick.getByRole("button", { name: "3+1" }).click();
    await quick.getByRole("link", { name: /Detaylı hesapla/ }).click();
    await expect(page).toHaveURL(/\/fiyat-hesapla\?.*area=115/);
    await expect(page.getByRole("group", { name: "Oda sayısı" }).getByRole("button", { name: "3+1" })).toHaveAttribute("aria-pressed", "true");
  });
});
