import { expect, test } from "@playwright/test";

test.describe("gezinme", () => {
  test("masaüstü hizmetler menüsü", async ({ page, isMobile }) => {
    test.skip(isMobile, "yalnızca masaüstü");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Ana menü" });
    const trigger = nav.getByRole("button", { name: /Hizmetler/ });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const link = nav.getByRole("link", { name: /Dış cephe/ });
    await expect(link).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(link).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await nav.getByRole("link", { name: /Ofis/ }).click();
    await expect(page).toHaveURL(/\/is-yeri-boyama\/ofis-boyama$/);
  });

  test("mobil menü açılıyor, kapanıyor ve yönlendiriyor", async ({ page, isMobile }) => {
    test.skip(!isMobile, "yalnızca mobil");
    await page.goto("/");
    await page.getByRole("button", { name: /Menü/ }).click();
    const dialog = page.getByRole("dialog", { name: "Site menüsü" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: /Menü/ }).click();
    await dialog.getByRole("link", { name: "Renk Kartelası" }).click();
    await expect(page).toHaveURL(/\/renk-kartelasi$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("ilçe ve mahalle arama", async ({ page }) => {
    await page.goto("/istanbul-boyaci");
    await page.getByLabel(/Mahallenizi ya da ilçenizi yazın/).fill("caferag");
    await page.locator("#yer-sonuc").getByRole("link", { name: /Caferağa/ }).click();
    await expect(page).toHaveURL(/\/kadikoy-caferaga-boyaci$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Caferağa");
  });

  test("klavye ile içeriğe atlama bağlantısı", async ({ page, isMobile }) => {
    test.skip(isMobile, "klavye");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /İçeriğe geç/ });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await expect(page).toHaveURL(/#icerik$/);
  });
});
