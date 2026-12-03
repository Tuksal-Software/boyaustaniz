// Ekran görüntüsü yardımcı aracı (tasarım incelemesi için).
// Kullanım: node scripts/shots.mjs <baseUrl> <outDir> <path> [path...] [--mobile] [--full] [--clip=y,h]
import { chromium, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";

const [base, out, ...rest] = process.argv.slice(2);
const flags = rest.filter((a) => a.startsWith("--"));
const paths = rest.filter((a) => !a.startsWith("--"));
const mobile = flags.includes("--mobile");
const full = flags.includes("--full");
const widthFlag = flags.find((f) => f.startsWith("--width="));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext(
  mobile
    ? { ...devices["iPhone 13"], deviceScaleFactor: 2 }
    : { viewport: { width: widthFlag ? Number(widthFlag.split("=")[1]) : 1440, height: 900 }, deviceScaleFactor: 1 },
);
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));
for (const p of paths) {
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
  if (full) {
    // Kaydırma tabanlı animasyonların tamamlanması için sayfayı aşağı kaydır
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      document.querySelectorAll("img[loading=lazy]").forEach((i) => i.setAttribute("loading", "eager"));
      await Promise.race([
        Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
      window.scrollTo(0, 0);
    });
  }
  await page.waitForTimeout(full ? 900 : 300);
  const name = (p === "/" ? "home" : p.replace(/[/?=&+%]/g, "_")) + (mobile ? "-m" : "") + ".png";
  await page.screenshot({ path: `${out}/${name}`, fullPage: full });
  console.log("shot", name);
}
if (errors.length) console.log("CONSOLE ERRORS:\n" + errors.join("\n"));
await browser.close();
