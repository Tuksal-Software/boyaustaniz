import { expect, test } from "@playwright/test";

test.describe("keşif formu", () => {
  test("boş gönderimde hatalar gösteriliyor ve ilk alana odaklanılıyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    await page.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    await expect(page.getByLabel("Adınız")).toBeFocused();
    await expect(page.getByText(/adınızı/i).first()).toBeVisible();
  });

  test("telefon numarası biçimleniyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    const phone = page.getByLabel("Telefon", { exact: true });
    await phone.fill("5355892071");
    await expect(phone).toHaveValue("0535 589 20 71");
  });

  test("geçerli talep gönderiliyor ve talep numarası veriliyor", async ({ page }) => {
    await page.goto("/ucretsiz-kesif");
    await page.getByLabel("Adınız").fill("Test Müşteri");
    await page.getByLabel("Telefon", { exact: true }).fill("05321234567");
    await page.getByLabel("İlçe").selectOption({ label: "Kadıköy" });
    await page.getByText("Hafta sonu", { exact: true }).click();
    await page.getByRole("checkbox").check();
    await page.waitForTimeout(1600); // bot koruması: çok hızlı gönderimler sessizce yok sayılır
    await page.getByRole("button", { name: /Ücretsiz keşif iste/ }).click();
    const status = page.getByRole("status");
    await expect(status).toContainText("Talebiniz bize ulaştı");
    await expect(status).toContainText(/BU-[A-Z0-9]{7}/);
  });
});
