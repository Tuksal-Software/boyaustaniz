#!/usr/bin/env node
/**
 * SEO taraması: sitemap'teki tüm sayfaları gezer.
 *   node scripts/seo-crawl.mjs [http://localhost:3200]
 * Denetler: 200 durum kodu, tekil <title> ve meta açıklama, uzunluklar,
 * kanonik adres, tek H1, lang="tr", geçerli JSON-LD, noindex olmaması,
 * sayfalardaki tüm iç bağlantıların çalışması ve görsellerde alt metni.
 */
const BASE = (process.argv[2] ?? "http://localhost:3200").replace(/\/$/, "");
const SITE = "https://boyaustaniz.com";
const CONCURRENCY = 16;

const errors = [];
const warnings = [];
const err = (url, msg) => errors.push(`${url}: ${msg}`);
const warn = (url, msg) => warnings.push(`${url}: ${msg}`);

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

async function pool(items, fn) {
  let i = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) {
      const item = items[i++];
      await fn(item);
    }
  });
  await Promise.all(workers);
}

const sitemapRes = await fetch(`${BASE}/sitemap.xml`);
if (!sitemapRes.ok) {
  console.error("sitemap.xml alınamadı", sitemapRes.status);
  process.exit(1);
}
const sitemap = await sitemapRes.text();
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`Sitemap: ${locs.length} adres`);

const robots = await (await fetch(`${BASE}/robots.txt`)).text();
if (!/Sitemap:\s*https:\/\/boyaustaniz\.com\/sitemap\.xml/i.test(robots)) err("/robots.txt", "sitemap satırı yok");
if (/Disallow:\s*\/\s*$/m.test(robots)) err("/robots.txt", "tüm site engellenmiş");

const titles = new Map();
const descs = new Map();
const links = new Set();
let checked = 0;

await pool(locs, async (loc) => {
  const path = loc.replace(SITE, "") || "/";
  const res = await fetch(BASE + path, { redirect: "manual" });
  if (res.status !== 200) return err(path, `durum ${res.status}`);
  const html = await res.text();
  checked++;

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  if (!title) err(path, "title yok");
  else {
    if (title.length > 70) warn(path, `title uzun (${title.length}): ${title}`);
    if (title.length < 20) warn(path, `title kısa (${title.length}): ${title}`);
    titles.set(title, [...(titles.get(title) ?? []), path]);
  }
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  if (!desc) err(path, "meta açıklama yok");
  else {
    if (desc.length > 170) warn(path, `açıklama uzun (${desc.length})`);
    if (desc.length < 70) warn(path, `açıklama kısa (${desc.length})`);
    descs.set(desc, [...(descs.get(desc) ?? []), path]);
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (canonical !== loc) err(path, `kanonik uyumsuz: ${canonical}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) err(path, "noindex var");
  if (!/<html[^>]*lang="tr"/.test(html)) err(path, 'lang="tr" yok');
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) err(path, `${h1} adet H1`);
  if (!/property="og:title"/.test(html)) err(path, "og:title yok");
  if (!/property="og:image"/.test(html)) warn(path, "og:image yok");

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const list = Array.isArray(data) ? data : [data];
      for (const d of list) if (!d["@context"] || !d["@type"]) err(path, "JSON-LD @context/@type eksik");
    } catch (e) {
      err(path, `JSON-LD geçersiz: ${e.message}`);
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) err(path, `alt metni olmayan görsel: ${m[0].slice(0, 80)}`);
  }
  for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#]*)/g)) {
    const href = decode(m[1]).split("?")[0];
    if (!href.startsWith("/_next")) links.add(href || "/");
  }
});

for (const [t, paths] of titles) if (paths.length > 1) err(paths.join(", "), `aynı title: ${t}`);
for (const [d, paths] of descs) if (paths.length > 1) err(paths.slice(0, 5).join(", "), `aynı açıklama (${paths.length} sayfa): ${d.slice(0, 60)}…`);

// İç bağlantılar
const sitemapPaths = new Set(locs.map((l) => l.replace(SITE, "") || "/"));
const toCheck = [...links].filter((l) => !sitemapPaths.has(l));
let broken = 0;
await pool(toCheck, async (href) => {
  const res = await fetch(BASE + href, { redirect: "manual" });
  if (res.status >= 400) {
    broken++;
    err(href, `kırık iç bağlantı (${res.status})`);
  }
});
const notInSitemap = [...links].filter((l) => !sitemapPaths.has(l) && !l.startsWith("/data/"));

console.log(`Taranan sayfa: ${checked}, benzersiz iç bağlantı: ${links.size}, sitemap dışında bağlantı: ${notInSitemap.length}, kırık: ${broken}`);
if (notInSitemap.length) console.log("Sitemap dışı bağlantılar:", notInSitemap.slice(0, 10).join(", "));
if (warnings.length) {
  console.log(`\nUyarılar (${warnings.length}):`);
  for (const w of warnings.slice(0, 25)) console.log("  - " + w);
  if (warnings.length > 25) console.log(`  … ve ${warnings.length - 25} uyarı daha`);
}
if (errors.length) {
  console.log(`\nHATALAR (${errors.length}):`);
  for (const e of errors.slice(0, 50)) console.log("  ✗ " + e);
  process.exit(1);
}
console.log("\n✓ SEO taraması temiz");
