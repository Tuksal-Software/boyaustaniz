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
    // Görünen çipe dokun (gizli radyo, mobilde yapışkan başlığın altında kalabiliyor)
    await page.locator("label").filter({ hasText: "Dış cephe" }).click();
    await expect(page.getByRole("radio", { name: "Dış cephe" })).toBeChecked();
    await expect(page).toHaveURL(/hizmet=dis-cephe-boyama/);
    await expect(page.getByRole("spinbutton", { name: /Kat sayısı/ })).toBeVisible();
  });

  test("eşyalı seçeneği kapatılınca fiyat düşüyor", async ({ page }) => {
    await page.goto("/ev-boyama/daire-boyama");
    const calc = page.locator("#fiyat");
    await calc.scrollIntoViewIfNeeded();
    const toNum = (t: string) => Number(t.split("–")[0].replace(/\D/g, ""));
    const before = toNum(await calc.getByRole("complementary", { name: "Tahmini fiyat" }).locator("[aria-live]").first().innerText());
    await calc.getByRole("switch", { name: /Daire eşyalı/ }).click({ force: true });
    await expect
      .poll(async () => toNum(await calc.getByRole("complementary", { name: "Tahmini fiyat" }).locator("[aria-live]").first().innerText()))
      .toBeLessThan(before);
  });

  test("'Kesin fiyat için ücretsiz keşif' keşif formunu açıyor; kafa karıştıran 'sabitle' dili yok", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    await expect(page.getByText(/sabitle/i)).toHaveCount(0);
    await expect(page.getByText(/Kesin fiyatı ücretsiz keşifte yerinde ölçüp yazılı olarak veririz/).first()).toBeVisible();
    await page.getByRole("button", { name: "Kesin fiyat için ücretsiz keşif" }).click();
    await expect(page.getByRole("heading", { name: "Kesin fiyat için ücretsiz keşif." })).toBeVisible();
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

  test("fiyat kartındaki ay etiketi her ay kendiliğinden güncelleniyor", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-03-10T10:00:00+03:00"));
    await page.goto("/fiyat-hesapla");
    const receipt = page.getByRole("complementary", { name: "Tahmini fiyat" });
    await expect(receipt.getByText("Mart 2027", { exact: true })).toBeVisible();
    await expect(page.getByText(/Birim fiyatlar: Mart 2027/)).toBeVisible();
  });

  test("iş yeri: çalışma zamanı seçiliyor, süre açık yazılıyor ('vardiya' yok)", async ({ page }) => {
    await page.goto("/fiyat-hesapla?hizmet=ofis-boyama");
    const receipt = page.getByRole("complementary", { name: "Tahmini fiyat" });
    await page.getByRole("radio", { name: /Hafta sonu/ }).check({ force: true });
    await expect(page).toHaveURL(/schedule=hafta-sonu/);
    await expect(receipt).toContainText(/\d+ gün \(\d+ hafta sonu\)/);
    await expect(receipt).toContainText("Hafta sonu çalışması farkı");
    await page.getByRole("radio", { name: /İş günleri/ }).check({ force: true });
    await expect(receipt).toContainText(/\d+ iş günü/);
    await expect(receipt).toContainText("iş günlerinde ya da gece veya hafta sonu");
    await expect(page.locator("body")).not.toContainText(/vardiya/i);
  });

  test("boya markası: Permolit seçilince fiyat düşüyor, Filli Boya daha pahalı", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    const toNum = (t: string) => Number(t.split("–")[0].replace(/\D/g, ""));
    const receipt = page.getByRole("complementary", { name: "Tahmini fiyat" });
    await expect(receipt).toContainText("Boya ve sarf malzemesi (Filli Boya)");
    const filli = toNum(await price(page).innerText());
    await page.getByRole("radio", { name: /Permolit/ }).check({ force: true });
    await expect(page).toHaveURL(/brand=permolit/);
    await expect(receipt).toContainText("Boya ve sarf malzemesi (Permolit)");
    await expect.poll(async () => toNum(await price(page).innerText())).toBeLessThan(filli);
    // sadece işçilikte marka seçimi gizlenir
    await page.getByRole("radio", { name: /Sadece işçilik/ }).check({ force: true });
    await expect(page.getByRole("radio", { name: /Permolit/ })).toHaveCount(0);
  });

  test("hızlı fiyat kartında marka seçimi ayrıntılı hesaba taşınıyor", async ({ page }) => {
    await page.goto("/");
    const quick = page.getByText("Hızlı fiyat").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
    await quick.getByRole("radio", { name: "Permolit" }).check({ force: true });
    await quick.getByRole("link", { name: /Detaylı hesapla/ }).click();
    await expect(page).toHaveURL(/brand=permolit/);
    await expect(page.getByRole("radio", { name: /Permolit/ })).toBeChecked();
  });
});
