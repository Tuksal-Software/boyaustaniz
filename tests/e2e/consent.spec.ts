import { expect, test, type Page } from "@playwright/test";

// İlk ziyaret: kayıtlı çerez tercihi yok
test.use({ storageState: { cookies: [], origins: [] } });

const GTM_URL = /^https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-TMTV6249/;

/** Testler Google'a gerçek istek göndermesin; GTM boş bir betikle karşılanır. */
async function stubGtm(page: Page) {
  await page.route(/^https:\/\/www\.googletagmanager\.com\//, (r) =>
    r.fulfill({ contentType: "application/javascript", body: "" }),
  );
}

/** dataLayer'daki gtag('consent', …) çağrıları: [komut, ad_storage] */
function consentCalls(page: Page) {
  return page.evaluate(() =>
    ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [])
      .filter((e) => e && (e as ArrayLike<unknown>)[0] === "consent")
      .map((e) => [String(e[1]), String((e[2] as { ad_storage?: string }).ad_storage)]),
  );
}

const bannerOf = (page: Page) => page.getByRole("dialog", { name: "Çerez tercihi" });

/** Ziyaretçi sayfayı kaydırır; bant ilk etkileşimde açılır (hidrasyon bitene kadar tekrar dener) */
async function scrollUntilBanner(page: Page) {
  await expect(async () => {
    await page.mouse.wheel(0, 200);
    await expect(bannerOf(page)).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 10_000 });
}

test.describe("Google Tag Manager ve çerez onayı", () => {
  test("GTM kapsayıcısı varsayılan 'reddedildi' onayıyla yükleniyor; Kabul et onayı günceller", async ({ page }) => {
    await stubGtm(page);
    const gtm = page.waitForRequest(GTM_URL);
    await page.goto("/");
    await gtm;
    expect(await consentCalls(page)).toEqual([["default", "denied"]]);

    await scrollUntilBanner(page);
    const banner = bannerOf(page);
    await banner.getByRole("button", { name: "Kabul et" }).click();
    await expect(banner).toBeHidden();
    expect(await consentCalls(page)).toEqual([
      ["default", "denied"],
      ["update", "granted"],
    ]);

    // Tercih hatırlanır: onay sayfa açılışında GTM'den önce verilir, bant tekrar çıkmaz
    const again = page.waitForRequest(GTM_URL);
    await page.reload();
    await again;
    expect(await consentCalls(page)).toEqual([
      ["default", "denied"],
      ["update", "granted"],
    ]);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
    await expect(bannerOf(page)).toHaveCount(0);
  });

  test("bant etkileşimden önce görünmez (LCP'ye girmez), ilk kaydırmada açılır", async ({ page }) => {
    await stubGtm(page);
    const gtm = page.waitForRequest(GTM_URL);
    await page.goto("/");
    await gtm;
    await page.waitForLoadState("networkidle");
    await expect(bannerOf(page)).toHaveCount(0);
    await scrollUntilBanner(page);
  });

  test("Reddet: onay 'reddedildi' kalır ve bant tekrar çıkmaz", async ({ page }) => {
    await stubGtm(page);
    await page.goto("/sss");
    await scrollUntilBanner(page);
    const banner = bannerOf(page);
    await banner.getByRole("button", { name: "Reddet" }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
    await expect(bannerOf(page)).toHaveCount(0);
    expect(await consentCalls(page)).toEqual([["default", "denied"]]);
  });
});
