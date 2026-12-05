import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const form = (page: Page) => page.locator("main form").filter({ has: page.getByLabel("Adınız") }).first();

async function fillAll(page: Page) {
  const f = form(page);
  await f.getByLabel("Adınız").fill("Test Müşteri");
  await f.getByLabel("Telefon", { exact: true }).fill("05321234567");
  await f.getByLabel("Hizmet").selectOption({ label: "Ofis Boyama" });
  await f.getByLabel("İlçe").selectOption({ label: "Kadıköy" });
  await f.getByText("Hafta sonu", { exact: true }).click();
  await f.getByRole("checkbox").check();
}

test.describe("keşif formu", () => {
  test("boş gönderimde her zorunlu alan için hata gösteriliyor ve ilk alana odaklanılıyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const f = form(page);
    await f.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    await expect(f.getByLabel("Adınız")).toBeFocused();
    for (const msg of [
      "Adınızı yazın.",
      "Geçerli bir telefon numarası yazın",
      "Hangi işi yaptırmak istediğinizi seçin.",
      "İlçenizi seçin.",
      "Keşif için uygun zamanı seçin.",
      "Devam etmek için aydınlatma metnini onaylayın.",
    ]) {
      await expect(f.getByText(msg)).toBeVisible();
    }
    await expect(f.getByText(/Göndermek için işaretli 6 alanı doldurun/)).toBeVisible();
    // Hiçbir seçenek önceden seçili gelmiyor
    await expect(f.getByRole("radio", { checked: true })).toHaveCount(0);
  });

  test("eksik alan doldurulunca hatası kalkıyor; diğer alanlarınki duruyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const f = form(page);
    await f.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    await f.getByLabel("İlçe").selectOption({ label: "Kadıköy" });
    await expect(f.getByText("İlçenizi seçin.")).toHaveCount(0);
    await expect(f.getByText("Hangi işi yaptırmak istediğinizi seçin.")).toBeVisible();
  });

  test("not alanı tıklamadan görünüyor ve isteğe bağlı", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const f = form(page);
    const note = f.getByLabel(/Notunuz/);
    await expect(note).toBeVisible();
    await expect(note).toBeEditable();
    await expect(f.getByText("isteğe bağlı")).toHaveCount(1);
    await expect(f.getByRole("button", { name: /Not eklemek/ })).toHaveCount(0);
  });

  test("telefon numarası biçimleniyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const phone = form(page).getByLabel("Telefon", { exact: true });
    await phone.fill("5355892071");
    await expect(phone).toHaveValue("0535 589 20 71");
  });

  test("eksiksiz doldurulan talep gönderiliyor ve talep numarası veriliyor", async ({ page }) => {
    // Canlı ya da dış bir sunucuda gerçek talep (işletmenin e-postasına) gönderilmez
    test.skip(!!process.env.E2E_BASE_URL, "E2E_BASE_URL ile dış sunucuda tam gönderim yapılmaz");
    await page.goto("/ucretsiz-kesif");
    await fillAll(page);
    await form(page).getByLabel(/Notunuz/).fill("Toplantı odası ve koridor");
    await page.waitForTimeout(1600); // bot koruması: çok hızlı gönderimler sessizce yok sayılır
    await form(page).getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    const status = page.getByRole("status").filter({ hasText: "Talebiniz bize ulaştı" });
    await expect(status).toBeVisible();
    await expect(status).toContainText(/BU-[A-Z0-9]{7}/);
  });

  test("koyu zemindeki (hesaplayıcı) formda hata metinleri okunur kontrastta", async ({ page }) => {
    await page.goto("/fiyat-hesapla");
    await page.getByRole("complementary", { name: "Tahmini fiyat" }).getByRole("button", { name: /keşif/i }).click();
    const dark = page.locator("#kesif-formu form");
    await dark.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    await expect(dark.getByText("Adınızı yazın.")).toBeVisible();
    const results = await new AxeBuilder({ page }).include("#kesif-formu").withRules(["color-contrast"]).analyze();
    expect(results.violations.map((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
  });
});
