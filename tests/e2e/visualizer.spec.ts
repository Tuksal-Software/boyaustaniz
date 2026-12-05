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

const diff = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

/** Mobilde yapışkan sahnenin altında kalmasın: öğeyi ekranın alt kısmına getir */
async function reveal(page: Page, loc: Locator) {
  await loc.evaluate((e) => {
    const r = e.getBoundingClientRect();
    window.scrollBy({ top: r.bottom - window.innerHeight + 110, behavior: "instant" });
  });
}

/** RAL kartelasında koda göre bir renge dokunur */
async function pickRal(page: Page, code: string) {
  const ral = page.getByRole("button", { name: "RAL Klasik" });
  await reveal(page, ral);
  await ral.click();
  await page.getByRole("searchbox", { name: /Renk adı/ }).fill(code);
  const swatch = page.getByRole("button", { name: new RegExp(`RAL ${code}`) });
  await reveal(page, swatch);
  await swatch.click();
}

// Örnek oda (1600x1068 kaynakta ölçülen noktalar, oran olarak)
const P = {
  leftWall: [0.4875, 0.421],
  rightWall: [0.875, 0.281],
  ceiling: [0.3125, 0.056],
  painting: [0.35, 0.393],
  tv: [0.6875, 0.468],
  sofa: [0.1875, 0.749],
  floor: [0.75, 0.889],
} as const;

/** Örnek oda fotoğrafı (renk seçilene kadar tuvalin altında görünen görsel) */
const sampleImage = (page: Page) => page.locator('img[src*="ornek-oda.jpg"]');

/** Sayfa açılır; örnek oda fotoğrafı yüklenmiş ve araç etkileşime hazır */
async function openSampleRoom(page: Page) {
  await page.goto("/renk-dene");
  await expect(page.locator("[data-ready]")).toHaveCount(1);
  await expect(sampleImage(page)).toBeVisible();
  await expect.poll(() => sampleImage(page).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  return page.getByRole("img", { name: /Örnek oda fotoğrafı/ });
}

/** Örnek odanın boyanmamış hâli: özgün fotoğraf, tuvalle aynı çözünürlükte (aracın kendi okumasıyla aynı yol) */
async function originalPixels(canvas: Locator, points: Record<string, readonly [number, number]>) {
  return canvas.evaluate(async (el, points) => {
    const c = el as HTMLCanvasElement;
    const im = new Image();
    im.src = "/visualizer/ornek-oda.jpg";
    await im.decode();
    const o = document.createElement("canvas");
    o.width = c.width;
    o.height = c.height;
    const x = o.getContext("2d", { willReadFrequently: true })!;
    x.imageSmoothingQuality = "high";
    x.drawImage(im, 0, 0, c.width, c.height);
    return Object.fromEntries(
      Object.entries(points).map(([k, [fx, fy]]) => {
        const d = x.getImageData(Math.round(fx * c.width), Math.round(fy * c.height), 1, 1).data;
        return [k, [d[0], d[1], d[2]]];
      }),
    ) as Record<string, number[]>;
  }, points);
}

async function openPhoto(page: Page) {
  await openSampleRoom(page);
  await page.locator('input[type="file"]').setInputFiles({ name: "oda.png", mimeType: "image/png", buffer: await roomPng(page) });
  const canvas = page.getByRole("img", { name: /Oda fotoğrafınız/ });
  await expect(canvas).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Boyamak istediğiniz duvara dokunun" })).toBeVisible();
  return canvas;
}

async function tap(canvas: Locator, fx: number, fy: number) {
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: fx * box.width, y: fy * box.height } });
}

test.use({ reducedMotion: "reduce" });

test("örnek oda: yalnızca renge dokununca duvarlar boyanıyor; eşyalar ve tavan değişmiyor", async ({ page }) => {
  const errors = collectErrors(page);
  const canvas = await openSampleRoom(page);

  // Araç çubuğu, geri al, karşılaştırma ve seçim payı yok
  for (const name of [/Duvar seç/, /Hariç/, /Fırça/, /Silgi/]) await expect(page.getByRole("radio", { name })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Geri al|karşılaştır/ })).toHaveCount(0);
  await expect(page.getByRole("slider")).toHaveCount(0);
  await expect(page.getByText(/Seçim payı|Vurgu duvarı ekle/)).toHaveCount(0);

  // Renk seçilmeden: örnek oda fotoğrafı olduğu gibi görünür, tuval henüz boyanmadı, yönlendirme metni var
  await expect(canvas).not.toHaveAttribute("data-drawn", "");
  await expect(page.getByText(/bir renge dokunun/).filter({ visible: true })).toBeVisible();

  await pickRal(page, "3020");
  await expect(canvas).toHaveAttribute("data-drawn", "");
  const before = await originalPixels(canvas, P);
  // Özgün fotoğrafta duvarlar beyaz
  expect(Math.abs(before.leftWall[0] - before.leftWall[2])).toBeLessThan(12);
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, ...P.leftWall);
    return r - g;
  }).toBeGreaterThan(60);
  const [r2, g2] = await pixel(canvas, ...P.rightWall);
  expect(r2 - g2).toBeGreaterThan(60);
  for (const k of ["ceiling", "painting", "tv", "sofa", "floor"] as const) {
    expect(diff(await pixel(canvas, P[k][0], P[k][1]), before[k]), k).toBeLessThan(4);
  }
  await expect(canvas).toHaveAccessibleName(/RAL 3020/);

  // Başka renge dokununca hemen o renk
  await pickRal(page, "5014");
  await expect.poll(async () => {
    const [r, , b] = await pixel(canvas, ...P.leftWall);
    return b - r;
  }).toBeGreaterThan(20);

  // WhatsApp mesajı renk adını ve kodunu içerir
  const wa = page.getByRole("link", { name: /Rengi WhatsApp/ });
  await expect(wa).toHaveAttribute("href", /RAL%205014/);
  await expect(wa).toHaveAttribute("href", /6C7C98/);

  // Görseli kaydet
  const save = page.getByRole("button", { name: "Görseli kaydet" });
  await reveal(page, save);
  const [download] = await Promise.all([page.waitForEvent("download"), save.click()]);
  expect(download.suggestedFilename()).toBe("boya-ustaniz-renk-denemesi.jpg");

  expect(errors).toEqual([]);
});

test("örnek oda: renk seçerken fotoğraf ekranda kalıyor", async ({ page }) => {
  const canvas = await openSampleRoom(page);
  await pickRal(page, "6018");
  const box = (await canvas.boundingBox())!;
  const vh = page.viewportSize()!.height;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(vh);
  // Seçilen tonun düğmesi de görünür (sahnenin altında kalmıyor)
  await expect(page.getByRole("button", { name: /RAL 6018/ })).toBeInViewport();
});

test("kendi fotoğrafı: dokun → boya, boyalı yere dokun → çıkar, baştan başla, örnek odaya dön", async ({ page }) => {
  const errors = collectErrors(page);
  const canvas = await openPhoto(page);
  const wall = await pixel(canvas, 0.1, 0.4);
  const far = await pixel(canvas, 0.9, 0.3);
  const sofa = await pixel(canvas, 0.8, 0.65);
  const floor = await pixel(canvas, 0.5, 0.9);

  // Renk seçilmemişti: ilk dokunuşta varsayılan renk (Kaktüs 60, yeşil) uygulanır
  await tap(canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, 0.1, 0.4);
    return g - r;
  }).toBeGreaterThan(15);
  expect(await pixel(canvas, 0.8, 0.65)).toEqual(sofa);
  expect(await pixel(canvas, 0.5, 0.9)).toEqual(floor);
  const ceil = await pixel(canvas, 0.5, 0.05);
  expect(Math.abs(ceil[0] - ceil[1])).toBeLessThan(6);

  // Boyalı yere dokunmak orayı çıkarır; dokunulan ilk yer boyalı kalır
  await tap(canvas, 0.9, 0.3);
  await expect(page.getByRole("status").filter({ hasText: "Taşan yer çıkarıldı" })).toBeVisible();
  await expect.poll(async () => diff(await pixel(canvas, 0.9, 0.3), far)).toBeLessThan(3);
  const [r1, g1] = await pixel(canvas, 0.1, 0.4);
  expect(g1 - r1).toBeGreaterThan(15);

  // Renk değişince boyalı alan yeni renge geçer
  await pickRal(page, "3020");
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, 0.1, 0.4);
    return r - g;
  }).toBeGreaterThan(60);

  // Aynı yere tekrar dokunmak o boyamayı tümden geri alır (duvar ortadan bölünmez)
  await tap(canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Boya kaldırıldı" })).toBeVisible();
  await expect.poll(async () => diff(await pixel(canvas, 0.1, 0.4), wall)).toBeLessThan(3);
  await expect(page.getByRole("button", { name: "Baştan başla" })).toHaveCount(0);

  // Yeniden boyanabilir; daha önce çıkarılan taşma düzeltmesi korunur
  await tap(canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  await expect.poll(async () => {
    const [r, g] = await pixel(canvas, 0.1, 0.4);
    return r - g;
  }).toBeGreaterThan(60);
  expect(diff(await pixel(canvas, 0.9, 0.3), far)).toBeLessThan(3);

  // Baştan başla: boya tümden kalkar
  const restart = page.getByRole("button", { name: "Baştan başla" });
  await reveal(page, restart);
  await restart.click();
  await expect.poll(async () => diff(await pixel(canvas, 0.1, 0.4), wall)).toBeLessThan(3);
  await expect(restart).toHaveCount(0);

  // Örnek odaya dönüş: seçili renk örnek odaya uygulanır
  await page.getByRole("button", { name: "Örnek oda" }).click();
  const sample = page.getByRole("img", { name: /Örnek oda fotoğrafı/ });
  await expect(sample).toHaveAccessibleName(/RAL 3020/);
  await expect.poll(async () => {
    const [r, g] = await pixel(sample, ...P.leftWall);
    return r - g;
  }).toBeGreaterThan(60);

  expect(errors).toEqual([]);
});

test("kartela bağlantısı rengi örnek odaya uygular; fotoğraf olmayan dosya reddedilir", async ({ page }) => {
  await page.goto("/renk-dene?set=ral-klasik&hex=6C7C98&ad=RAL%205014%20G%C3%BCvercin%20mavisi&aile=Mavi");
  await expect(page.getByText("RAL 5014 Güvercin mavisi").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "RAL Klasik" })).toHaveAttribute("aria-pressed", "true");
  const canvas = page.getByRole("img", { name: /Örnek oda fotoğrafı/ });
  await expect(canvas).toHaveAttribute("data-drawn", "");
  await expect.poll(async () => {
    const [r, , b] = await pixel(canvas, ...P.leftWall);
    return b - r;
  }).toBeGreaterThan(20);

  await page.locator('input[type="file"]').setInputFiles({ name: "not.txt", mimeType: "text/plain", buffer: Buffer.from("merhaba") });
  await expect(page.getByRole("alert").filter({ hasText: "fotoğraf değil" })).toBeVisible();
  // Örnek oda yerinde kalır
  await expect(canvas).toBeVisible();
});

test("örnek oda yüklenirken açılamayan bir dosya seçilse de örnek oda boyanır", async ({ page }) => {
  // Duvar haritası yavaş gelsin: hazırlık sürerken bozuk bir "fotoğraf" yüklenir
  await page.route("**/visualizer/ornek-oda-duvar.png", async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await page.goto("/renk-dene?set=ral-klasik&hex=6C7C98&ad=RAL%205014%20G%C3%BCvercin%20mavisi&aile=Mavi");
  await expect(page.locator("[data-ready]")).toHaveCount(1);
  await page.locator('input[type="file"]').setInputFiles({ name: "bozuk.jpg", mimeType: "image/jpeg", buffer: Buffer.from("bu bir fotoğraf değil") });
  await expect(page.getByRole("alert").filter({ hasText: "Fotoğraf açılamadı" })).toBeVisible();
  const canvas = page.getByRole("img", { name: /Örnek oda fotoğrafı/ });
  await expect(canvas).toHaveAttribute("data-drawn", "", { timeout: 10_000 });
  await expect.poll(async () => {
    const [r, , b] = await pixel(canvas, ...P.leftWall);
    return b - r;
  }).toBeGreaterThan(20);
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

test("örnek oda ve kendi fotoğrafı hazırken erişilebilirlik ihlali yok", async ({ page }) => {
  const axe = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const list = (r: Awaited<ReturnType<typeof axe>>) => r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

  await openSampleRoom(page);
  await pickRal(page, "3020");
  expect(list(await axe())).toEqual([]);

  await page.locator('input[type="file"]').setInputFiles({ name: "oda.png", mimeType: "image/png", buffer: await roomPng(page) });
  const canvas = page.getByRole("img", { name: /Oda fotoğrafınız/ });
  await tap(canvas, 0.2, 0.4);
  await expect(page.getByRole("status").filter({ hasText: "Duvar boyandı" })).toBeVisible();
  expect(list(await axe())).toEqual([]);
});
