// Tek bir öğenin görüntüsü: node scripts/shot-el.mjs <url> <selector> <out.png> [--mobile] [--width=NNN]
import { chromium, devices } from "@playwright/test";
const [, , url, selector, out, ...flags] = process.argv;
const mobile = flags.includes("--mobile");
const w = flags.find((f) => f.startsWith("--width="));
const b = await chromium.launch();
const ctx = await b.newContext(
  mobile ? { ...devices["Pixel 7"], ...(w ? { viewport: { width: Number(w.slice(8)), height: 900 } } : {}) } : { viewport: { width: 1440, height: 900 } },
);
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "networkidle" });
await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
const el = page.locator(selector).first();
await el.scrollIntoViewIfNeeded();
await el.screenshot({ path: out });
console.log("ok", out);
await b.close();
