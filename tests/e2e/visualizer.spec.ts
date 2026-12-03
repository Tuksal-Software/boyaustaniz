import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { collectErrors } from "./helpers";

/**
 * Sentetik oda fotoğrafı (600x400, PNG): açık tavan, gölgeli bej duvar, lacivert koltuk, ahşap zemin.
 * Tarayıcıda çizilir; testin dış bir görsel dosyasına ihtiyacı yok.
 */
async function roomPng(page: Page): Promise<Buffer> {
  const b64 = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 600;
    c.height = 400;
    const x = c.getContext("2d")!;
    x.fillStyle = "#F4F2EE";
    x.fillRect(0, 0, 600, 70);
    const g = x.createLinearGradient(0, 0, 600, 0);
    g.addColorStop(0, "#E2D4B8");
    g.addColorStop(1, "#B9AC93");
    x.fillStyle = g;
    x.fillRect(0, 70, 600, 250);
    x.fillStyle = "#24345E";
    x.fillRect(380, 210, 190, 110);
    x.fillStyle = "#8A5A36";
    x.fillRect(0, 320, 600, 80);
    return c.toDataURL("image/png").split(",")[1];
  });
  return Buffer.from(b64, "base64");
}

/** Görüntü koordinatında (oran) tuvaldeki rengi okur */
async function pixel(canvas: Locator, fx: number, fy: number) {
  return canvas.evaluate(
    (el, [fx, fy]) => {
      const c = el as HTMLCanvasElement;
      const d = c.getContext("2d")!.getImageData(Math.round(fx * c.width), Math.round(fy * c.height), 1, 1).data;
      return [d[0], d[1], d[2]];
    },
    [fx, fy] as const,
  );
}

/** Mobilde yapışkan sahnenin altında kalmasın: öğeyi ekranın alt kısmına getir */
async function reveal(page: Page, loc: Locator) {
  await loc.evaluate((e) => {
    const r = e.getBoundingClientRect();
    window.scrollBy({ top: r.bottom - window.innerHeight + 110, behavior: "instant" });
  });
}

async function openRoom(page: Page) {
  await page.goto("/renk-dene");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("duvarınızda");
  await page.locator('input[type="file"]').setInputFiles({ name: "oda.png", mimeType: "image/png", buffer: await roomPng(page) });
  const canvas = page.getByRole("img", { name: /Oda fotoğrafı/ });
  await expect(canvas).toBeVisible();
  return canvas;
}

async function tapWall(page: Page, canvas: Locator, fx: number, fy: number) {
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: fx * box.width, y: fy * box.height } });
}

test.use({ reducedMotion: "reduce" });

test("fotoğraf yükle → duvara dokun → renk değiştir → karşılaştır → geri al → kaydet", async ({ page }) => {
  const errors = collectErrors(page);
  const canvas = await openRoom(page);

  const wallBefore = await pixel(canvas, 0.3, 0.5);
  const sofaBefore = await pixel(canvas, 0.8, 0.65);
  const floorBefore = await pixel(canvas, 0.5, 0.9);

  // Duvara dokun: varsayılan renk (Kaktüs 60, yeşil) uygulanır
  await tapWall(page, canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  await expect.poll(async () => (await pixel(canvas, 0.3, 0.5))[1] - (await pixel(canvas, 0.3, 0.5))[0]).toBeGreaterThan(15);
  // Koltuk ve zemin değişmez
  expect(await pixel(canvas, 0.8, 0.65)).toEqual(sofaBefore);
  expect(await pixel(canvas, 0.5, 0.9)).toEqual(floorBefore);
  // Tavan boyanmaz
  const ceil = await pixel(canvas, 0.5, 0.05);
  expect(Math.abs(ceil[0] - ceil[1])).toBeLessThan(6);

  // RAL kartelasından kırmızı seç
  const ral = page.getByRole("button", { name: "RAL Klasik" });
  await reveal(page, ral);
  await ral.click();
  await page.getByRole("searchbox", { name: /Renk adı/ }).fill("3020");
  const swatch = page.getByRole("button", { name: /RAL 3020/ });
  await reveal(page, swatch);
  await swatch.click();
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, 0.3, 0.5);
    return r - g;
  }).toBeGreaterThan(60);
  await expect(page.getByRole("button", { name: /Yüzey 1/ })).toContainText("RAL 3020");

  // Önce / sonra: çizgi en sağdayken fotoğrafın aslı görünür
  await page.getByRole("button", { name: "Önce ve sonra karşılaştır" }).click();
  await page.getByRole("slider", { name: "Karşılaştırma çizgisi" }).fill("100");
  await expect.poll(() => pixel(canvas, 0.3, 0.5)).toEqual(wallBefore);
  await page.getByRole("button", { name: "Önce ve sonra karşılaştır" }).click();

  // Geri al: yeşile döner
  await page.getByRole("button", { name: "Geri al" }).click();
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, 0.3, 0.5);
    return g - r;
  }).toBeGreaterThan(15);

  // WhatsApp mesajı renk adını ve kodunu içerir
  const wa = page.getByRole("link", { name: /Renkleri WhatsApp/ });
  await expect(wa).toHaveAttribute("href", /Kakt%C3%BCs%2060/);
  await expect(wa).toHaveAttribute("href", /82A686/);

  // Görseli kaydet
  const save = page.getByRole("button", { name: "Görseli kaydet" });
  await reveal(page, save);
  const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
  expect(download.suggestedFilename()).toBe("boya-ustaniz-renk-denemesi.jpg");

  expect(errors).toEqual([]);
});

test("fırça ve silgi: koltuğu boyar, sonra siler", async ({ page }) => {
  const canvas = await openRoom(page);
  const sofa = await pixel(canvas, 0.8, 0.65);
  await page.getByRole("radio", { name: /Fırça/ }).check({ force: true });
  const box = (await canvas.boundingBox())!;
  const at = (fx: number, fy: number) => [box.x + fx * box.width, box.y + fy * box.height] as const;
  await page.mouse.move(...at(0.7, 0.65));
  await page.mouse.down();
  await page.mouse.move(...at(0.8, 0.65), { steps: 6 });
  await page.mouse.move(...at(0.9, 0.65), { steps: 6 });
  await page.mouse.up();
  await expect.poll(() => pixel(canvas, 0.8, 0.65)).not.toEqual(sofa);

  await page.getByRole("radio", { name: /Silgi/ }).check({ force: true });
  await page.mouse.move(...at(0.68, 0.65));
  await page.mouse.down();
  await page.mouse.move(...at(0.92, 0.65), { steps: 12 });
  await page.mouse.up();
  await expect.poll(() => pixel(canvas, 0.8, 0.65)).toEqual(sofa);
});

test("hariç tut: taşan bölge geri alınır", async ({ page }) => {
  const canvas = await openRoom(page);
  await page.getByRole("slider", { name: /Seçim payı/ }).fill("100");
  await tapWall(page, canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  const ceilPainted = await pixel(canvas, 0.5, 0.05);
  await page.getByRole("radio", { name: /Hariç/ }).check({ force: true });
  if (Math.abs(ceilPainted[0] - ceilPainted[1]) > 6) {
    // Geniş payda tavana taştıysa hariç tut, tavan aslına dönmeli
    await tapWall(page, canvas, 0.5, 0.06);
    await expect.poll(async () => {
      const [r, g] = await pixel(canvas, 0.5, 0.05);
      return Math.abs(r - g);
    }).toBeLessThan(6);
  } else {
    // Taşmadıysa boyanmamış yere dokunmak uyarı verir
    await tapWall(page, canvas, 0.5, 0.06);
    await expect(page.getByRole("status").filter({ hasText: "zaten boyanmıyor" })).toBeVisible();
  }
  // Duvar hâlâ boyalı
  const [r, g] = await pixel(canvas, 0.3, 0.5);
  expect(g - r).toBeGreaterThan(15);
});

test("kartela bağlantısı rengi taşır; fotoğraf olmayan dosya reddedilir", async ({ page }) => {
  await page.goto("/renk-dene?set=ral-klasik&hex=F7F9EF&ad=RAL%209010%20Saf%20beyaz&aile=Beyaz%20ve%20siyah");
  await expect(page.getByText("RAL 9010 Saf beyaz").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "RAL Klasik" })).toHaveAttribute("aria-pressed", "true");

  await page.locator('input[type="file"]').setInputFiles({ name: "not.txt", mimeType: "text/plain", buffer: Buffer.from("merhaba") });
  await expect(page.getByRole("alert").filter({ hasText: "fotoğraf değil" })).toBeVisible();
});

test("kartelada seçilen renk 'Odanızda deneyin' ile araca geçer", async ({ page }) => {
  await page.goto("/renk-kartelasi#ral-klasik");
  await expect(page.getByRole("tab", { name: /Klasik/ })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("searchbox").fill("5014");
  await page.getByRole("button", { name: /RAL 5014/ }).first().click();
  const link = page.getByRole("link", { name: /odanızda deneyin|odamın fotoğrafında dene/i }).filter({ visible: true }).first();
  await link.click();
  await expect(page).toHaveURL(/\/renk-dene\?set=ral-klasik&hex=6C7C98/);
  await expect(page.getByText("RAL 5014 Güvercin mavisi").first()).toBeVisible();
});

test("araç hazır haldeyken erişilebilirlik ihlali yok", async ({ page }) => {
  await openRoom(page);
  const canvas = page.getByRole("img", { name: /Oda fotoğrafı/ });
  await tapWall(page, canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
});
