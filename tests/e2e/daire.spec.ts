import { expect, test, type Page } from "@playwright/test";

const receipt = (page: Page) => page.getByRole("complementary", { name: "Tahmini fiyat" });
const total = (page: Page) => receipt(page).locator("[aria-live]").first();

/** Eşyalı ve boş daire boyama tek "Daire / Ev Boyama" çatısında */
test.describe("daire / ev boyama", () => {
  test("eski eşyalı/boş daire adresleri kalıcı olarak yeni sayfaya yönleniyor", async ({ request }) => {
    for (const [old, to] of [
      ["/ev-boyama/esyali-daire-boyama", /\/ev-boyama\/daire-boyama$/],
      ["/ev-boyama/bos-daire-boyama", /\/ev-boyama\/daire-boyama\?furnished=0$/],
    ] as const) {
      const res = await request.get(old, { maxRedirects: 0 });
      expect(res.status(), old).toBe(308);
      expect(res.headers().location, old).toMatch(to);
    }
    const res = await request.get("/ev-boyama/daire-boyama");
    expect(res.status()).toBe(200);
  });

  test("ev boyama kategorisinde tek daire hizmeti listeleniyor", async ({ page }) => {
    await page.goto("/ev-boyama");
    const main = page.locator("main");
    await expect(main.getByRole("link", { name: /Daire \/ Ev Boyama/ }).first()).toBeVisible();
    await expect(main.getByText("Eşyalı Daire Boyama")).toHaveCount(0);
    await expect(main.getByText("Boş Daire Boyama")).toHaveCount(0);
  });

  test("hesaplayıcıda eşyalı/boş anahtarı fiyatı ve özeti değiştiriyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla?hizmet=daire-boyama");
    const sw = page.getByRole("switch", { name: /Daire eşyalı/ });
    await expect(sw).toBeChecked();
    await expect(receipt(page)).toContainText("eşyalı daire");
    const before = await total(page).innerText();
    await sw.click({ force: true });
    await expect(sw).not.toBeChecked();
    await expect(total(page)).not.toHaveText(before);
    await expect(receipt(page)).toContainText("boş daire");
    await expect(page).toHaveURL(/furnished=0/);
  });

  test("eski boş daire bağlantısı hesaplayıcıyı boş daire olarak açıyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla?hizmet=bos-daire-boyama");
    await expect(page.getByRole("switch", { name: /Daire eşyalı/ })).not.toBeChecked();
    await expect(receipt(page)).toContainText("boş daire");
  });

  test("eski boş daire sayfası, yeni sayfanın hesaplayıcısını boş daire olarak açıyor", async ({ page }) => {
    await page.goto("/ev-boyama/bos-daire-boyama");
    await expect(page).toHaveURL(/\/ev-boyama\/daire-boyama\?furnished=0$/);
    // Hem üstteki hızlı fiyat kartı hem aşağıdaki hesaplayıcı "boş" açılır
    const switches = page.getByRole("switch", { name: /Daire eşyalı/ });
    await expect(switches).toHaveCount(2);
    for (const sw of await switches.all()) await expect(sw).not.toBeChecked();
    await expect(receipt(page)).toContainText("boş daire");
    // Adresi parametresiz açan ziyaretçi eşyalı varsayılanı görür
    await page.goto("/ev-boyama/daire-boyama");
    for (const sw of await switches.all()) await expect(sw).toBeChecked();
  });

  test("hizmet sayfası adresteki başka bir hizmete geçmiyor", async ({ page }) => {
    await page.goto("/is-yeri-boyama/ofis-boyama?hizmet=daire-boyama&area=200");
    await expect(receipt(page)).not.toContainText("daire");
    await expect(page.getByRole("switch", { name: /Daire eşyalı/ })).toHaveCount(0);
  });

  test("formda daire seçilince eşyalı/boş seçimi isteniyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const form = page.locator("form").filter({ has: page.getByLabel("Adınız") });
    await expect(form.getByText("Daireniz eşyalı mı, boş mu?")).toHaveCount(0);
    await form.getByLabel("Hizmet").selectOption({ label: "Daire / Ev Boyama" });
    await expect(form.getByText("Daireniz eşyalı mı, boş mu?")).toBeVisible();
    await form.getByLabel("Adınız").fill("Test Müşteri");
    await form.getByLabel("Telefon", { exact: true }).fill("05321234567");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    await expect(form.getByText("Daireniz eşyalı mı, boş mu? Birini seçin.")).toBeVisible();
    await form.getByText("Boş", { exact: true }).click();
    await expect(form.getByRole("radio", { name: "Boş" })).toBeChecked();
  });

  test("hesaplayıcıdaki boş seçimi keşif formuna taşınıyor", async ({ page }) => {
    await page.goto("/fiyat-hesapla?hizmet=daire-boyama&furnished=0");
    await receipt(page).getByRole("button", { name: /keşif/i }).click();
    const form = page.locator("#kesif-formu form");
    await expect(form.getByRole("radio", { name: "Boş" })).toBeChecked();
    await expect(form.getByRole("radio", { name: "Eşyalı" })).not.toBeChecked();
  });
});
