#!/usr/bin/env node
/**
 * Lighthouse ölçümü (mobil + masaüstü). Production sunucusuna karşı çalıştırın:
 *   npm run build && npx next start -p 3200 & node scripts/lighthouse.mjs [http://localhost:3200]
 * Rapor JSON'ları: .lighthouse/ klasörü
 */
import fs from "node:fs";
import lighthouse from "lighthouse";
// Lighthouse'un resmî masaüstü ön ayarı (PageSpeed Insights ile aynı): masaüstü ağ/işlemci kısıtlaması,
// ekran ve tarayıcı kimliği. Yalnız formFactor vermek mobil kısıtlamayla masaüstü eşiklerini karıştırır.
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import * as chromeLauncher from "chrome-launcher";
import { chromium } from "@playwright/test";

const BASE = (process.argv[2] ?? "http://localhost:3200").replace(/\/$/, "");
const PAGES = [
  "/",
  "/ev-boyama/daire-boyama",
  "/bina-boyama",
  "/hizmetler",
  "/fiyat-hesapla",
  "/renk-kartelasi",
  "/renk-dene",
  "/kadikoy-caferaga-boyaci",
  "/ucretsiz-kesif",
];
const MIN = { performance: 90, accessibility: 95, "best-practices": 95, seo: 95 };

fs.mkdirSync(".lighthouse", { recursive: true });
const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH ?? chromium.executablePath(),
  chromeFlags: ["--headless=new", "--no-sandbox"],
});
let fail = false;
const rows = [];
try {
  for (const formFactor of ["mobile", "desktop"]) {
    for (const p of PAGES) {
      const config = formFactor === "desktop" ? desktopConfig : { extends: "lighthouse:default", settings: { formFactor: "mobile" } };
      const r = await lighthouse(BASE + p, { port: chrome.port, output: "json", logLevel: "error" }, config);
      const lhr = r.lhr;
      const s = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]));
      const a = lhr.audits;
      rows.push({
        form: formFactor,
        page: p,
        perf: s.performance,
        a11y: s.accessibility,
        bp: s["best-practices"],
        seo: s.seo,
        LCP: a["largest-contentful-paint"].displayValue,
        CLS: a["cumulative-layout-shift"].displayValue,
        TBT: a["total-blocking-time"].displayValue,
        FCP: a["first-contentful-paint"].displayValue,
        RTT: lhr.configSettings.throttling.rttMs,
        CPU: lhr.configSettings.throttling.cpuSlowdownMultiplier,
      });
      fs.writeFileSync(`.lighthouse/${formFactor}${p.replace(/\//g, "_") || "_"}.json`, r.report);
      for (const [k, min] of Object.entries(MIN)) if (s[k] < min) fail = true;
    }
  }
} finally {
  await chrome.kill();
}
console.table(rows);
console.log(fail ? `✗ Eşik altı puan var (eşikler: ${JSON.stringify(MIN)})` : "✓ Tüm puanlar eşiklerin üstünde");
process.exit(fail ? 1 : 0);
