#!/usr/bin/env node
/**
 * Üretilmiş HTML'i html-validate ile denetler.
 *   node scripts/html-validate.mjs [http://localhost:3200]
 */
import { HtmlValidate, FileSystemConfigLoader, formatterFactory } from "html-validate";

const BASE = (process.argv[2] ?? "http://localhost:3200").replace(/\/$/, "");
const PAGES = [
  "/", "/hizmetler", "/ev-boyama", "/bina-boyama", "/is-yeri-boyama",
  "/ev-boyama/esyali-daire-boyama", "/ev-boyama/tek-oda-ve-vurgu-duvari", "/ev-boyama/mutfak-dolabi-boyama",
  "/bina-boyama/dis-cephe-boyama", "/bina-boyama/apartman-merdiven-boyama", "/is-yeri-boyama/ofis-boyama",
  "/fiyat-hesapla", "/ucretsiz-kesif", "/renk-kartelasi", "/renk-dene", "/istanbul-boyaci", "/kadikoy-boyaci",
  "/kadikoy-caferaga-boyaci", "/adalar-boyaci", "/besiktas-levent-boyaci", "/garanti", "/nasil-calisiyoruz",
  "/sss", "/iletisim", "/kvkk", "/cerez-politikasi", "/bulunamadi",
];

const validator = new HtmlValidate(new FileSystemConfigLoader());
const format = formatterFactory("stylish");
let failed = 0;
for (const p of PAGES) {
  const res = await fetch(BASE + p);
  const expected = p === "/bulunamadi" ? 404 : 200;
  if (res.status !== expected) {
    failed++;
    console.log(`${p}: durum ${res.status} (beklenen ${expected})`);
  }
  const html = await res.text();
  const report = await validator.validateString(html, p);
  if (!report.valid) {
    failed++;
    console.log(format(report.results));
  }
}
console.log(failed ? `✗ ${failed}/${PAGES.length} sayfada HTML hatası` : `✓ ${PAGES.length} sayfanın HTML'i geçerli`);
process.exit(failed ? 1 : 0);
