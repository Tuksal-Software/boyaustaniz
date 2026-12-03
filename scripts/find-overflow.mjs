import { chromium, devices } from "@playwright/test";
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices["Pixel 7"] });
const page = await ctx.newPage();
for (const p of ["/", "/fiyat-hesapla", "/garanti", "/kadikoy-boyaci"]) {
  await page.goto((process.argv[2] ?? "http://localhost:3200") + p, { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const rect = el.getBoundingClientRect();
      if (rect.right > W + 1 && rect.width > 0) {
        // yalnızca taşmayı başlatan (ebeveyni taşmayan) öğeler
        const pr = el.parentElement.getBoundingClientRect();
        if (pr.right <= W + 1) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 90)} right=${Math.round(rect.right)} W=${W}`);
      }
    }
    return out.slice(0, 8);
  });
  console.log(p, "\n  " + r.join("\n  "));
}
await b.close();
