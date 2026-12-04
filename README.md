# Boya Ustanız — boyaustaniz.com

İstanbul'da ev, bina ve iş yeri boyama hizmeti veren Boya Ustanız'ın web sitesi.
Konumlandırma: **en ucuz değil; güvenilir, düzenli, profesyonel.** Her sayfada üç söz öne çıkar:
**Sürpriz Maliyet Yok · Ücretsiz Keşif · İş Garantisi**. Hero'da odak: **maskeleme bandı, hışır örtü, temiz teslimat.**

## Teknoloji

| | |
|---|---|
| Çatı | Next.js 16 (App Router, Turbopack, Cache Components + Partial Prerendering) |
| UI | React 19, TypeScript (strict), Tailwind CSS 4 (CSS-first `@theme`), özel SVG illüstrasyonlar |
| Doğrulama | zod 4 (form, sunucu tarafında yeniden doğrulanır) |
| Test | Vitest (birim), Playwright (uçtan uca, masaüstü + Pixel 7), axe-core (WCAG 2.2 AA), html-validate, Lighthouse |

Harici UI kütüphanesi, görsel bankası fotoğrafı ve web fontu dışında bağımlılık yoktur; ilk yük ~0,9 sn LCP (mobil, Lighthouse).

## Kurulum

```bash
npm install
cp .env.example .env.local    # değerleri doldurun (hiçbiri zorunlu değil)
npm run dev                   # http://localhost:3000
```

Canlıya çıkmadan önce **en az bir form teslim kanalı** tanımlayın (`LEAD_WEBHOOK_URL`, `RESEND_API_KEY` + `LEAD_EMAIL_TO` ya da `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`). Hiçbiri yoksa form, kullanıcıyı hatayla birlikte WhatsApp'a yönlendirir; talep kaybolmaz ama size de düşmez.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` / `npm start` | Production derleme (~1.040 sayfa statik üretilir) / sunucu |
| `npm run typecheck` | TypeScript denetimi |
| `npm run lint` | ESLint |
| `npm test` | Birim testleri (fiyat motoru, hesaplayıcı URL durumu, form şeması, renk, ilçe/mahalle verisi, 404 yönlendirmesi, meta uzunlukları, Instagram bölümü, duvar seçme/boyama algoritması, kartela arama) |
| `npm run test:e2e` | Playwright: 20 ana sayfanın açılışı + konsol hatası + yatay taşma, sabit Ara/WhatsApp, hesaplayıcı, form, renk kartelası, renk deneme aracı (fotoğraf yükle → duvara dokun → RAL seç → karşılaştır → geri al → fırça/silgi → kaydet), menüler, 404, erişilebilirlik (axe, WCAG 2.2 AA) — masaüstü ve mobil |
| `npm run test:seo` | Sitemap'teki tüm adresleri tarar: 200, tekil title/açıklama, kanonik, tek H1, JSON-LD, kırık iç bağlantı, görsel alt metni, og:image |
| `npm run test:html` | 27 temsilî sayfanın HTML'ini html-validate ile denetler |
| `npm run lighthouse` | 7 sayfa × mobil/masaüstü Lighthouse; eşikler: performans 90, diğerleri 95 |
| `npm run check` | Hepsi sırayla (typecheck → lint → birim → build → e2e → SEO + HTML) |
| `npm run check:perf` | Production sunucusunu açıp Lighthouse çalıştırır |
| `npm run build:colors` | `data/colors/*.json` kartela verisinden `public/data/colors/` ve `src/content/colors-summary.ts` üretir |

`test:seo`, `test:html` ve `lighthouse` çalışan bir production sunucusu bekler (varsayılan `http://localhost:3200`); `scripts/with-server.mjs` bunu otomatik açıp kapatır.

Görsel QA yardımcıları: `scripts/shots.mjs` (tam sayfa ekran görüntüsü), `scripts/shot-el.mjs` (tek öğe), `scripts/find-overflow.mjs` (mobilde yatay taşmaya yol açan öğeyi bulur), `scripts/split.mjs` / `scripts/montage.mjs` (uzun görüntüleri bölme/birleştirme), `scripts/visualizer-tune.mjs` (renk deneme algoritmasını gerçek bir fotoğrafta dener: `NODE_NO_WARNINGS=1 node scripts/visualizer-tune.mjs oda.jpg cikti.jpg 6C7C98 0.5 0.3,0.4 -0.5,0.05` — `x,y` dokunuş oranı, `-` hariç tut).

## Sayfa yapısı

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa: hero (maskeleme/örtü/temiz teslim), söz, hizmetler, koruma düzeni, hızlı fiyat, süreç, kurumsal, kartela, Instagram, ilçeler, SSS |
| `/ev-boyama`, `/bina-boyama`, `/is-yeri-boyama` | Kategori sayfaları |
| `/{kategori}/{hizmet}` | 10 hizmet açılış sayfası (eşyalı, boş, tek oda, kapı-kasa-süpürgelik, mutfak dolabı, dış cephe, merdiven, ofis, mağaza, kafe-restoran). İş yeri sayfalarında **mesai dışı/hafta sonu** ve **faturalı/sözleşmeli** vurgusu |
| `/fiyat-hesapla` | Ayrıntılı fiyat hesaplayıcı (kalem kalem, litre/usta/gün, paylaşılabilir bağlantı, WhatsApp'a gönder) + fiyat tablosu |
| `/renk-kartelasi` | Filli Boya 1.284 iç / 522 dış, Permolit ve 209 RAL kodu — ana renge dokun, ara tonları gör, odada önizle, "Kendi odanızda deneyin", WhatsApp'tan gönder |
| `/renk-dene` | **Renk deneme aracı**: oda fotoğrafı yükle, duvara dokun, kartela rengi ya da RAL kodu uygula (bkz. aşağıda) |
| `/istanbul-boyaci` | 39 ilçe + mahalle arama |
| `/{ilce}-boyaci` | 39 ilçe sayfası (ilçeye özgü yapı stoku, ustadan not, komşu ilçeler, SSS) |
| `/{ilce}-{mahalle}-boyaci` | 966 mahalle sayfası |
| `/ucretsiz-kesif`, `/iletisim` | Keşif randevu formu, iletişim |
| `/garanti`, `/nasil-calisiyoruz`, `/hizmetler`, `/sss` | Güven ve süreç sayfaları |
| `/kvkk`, `/cerez-politikasi` | Yasal metinler (**hukuki kontrol gerekir**) |

Bilinmeyen adresler `src/proxy.ts` ile gerçek **404** durum koduyla döner.

## İçerik nereden düzenlenir?

| Ne | Dosya |
|---|---|
| Telefon, WhatsApp, e-posta, çalışma saatleri, garanti süresi | `src/config/site.ts` |
| Birim fiyatlar, katsayılar, fiyat sürümü ("Aralık 2026") | `src/lib/pricing.ts` (değişiklikten sonra `npm test`) |
| Hizmet metinleri, kapsam, SSS, süreler | `src/content/services.ts`, `src/content/catalog.ts` |
| İlçe tanıtımları, mahalle listeleri, ustadan notlar | `src/content/districts.ts` |
| Mahalle sayfası şablon metinleri | `src/content/place-copy.ts` |
| Ana sayfa metinleri | `src/content/home.ts`, `src/app/page.tsx` |
| Kartela verisi | `data/colors/*.json` → `npm run build:colors` |

`src/app/sitemap.ts` içindeki `CONTENT_UPDATED` tarihini içerik güncellemelerinde ilerletin.

## Renk deneme aracı (`/renk-dene`)

- Fotoğraf **tarayıcıda** işlenir; sunucuya gönderilmez, depolanmaz (KVKK açısından veri işleme yok). Yapay zekâ modeli ya da dış servis kullanılmaz.
- Algoritma `src/lib/wall-paint.ts`: dokunulan noktadan Lab renk uzayında bölge büyütme (kenar engeli + renk/açıklık payı), "Hariç tut" dokunuşlarıyla kenar ağırlıklı jeodezik ayırma, boyamada fotoğrafın ışık-gölge haritası korunur (doğrusal ışıkta çarpım). 1.100–1.400 px'te dokunuş başına ~0,1 sn.
- Araçlar: Duvar seç, Hariç tut, Fırça, Silgi, seçim payı, geri al, önce/sonra, 3 yüzeye kadar farklı renk (vurgu duvarı).
- Çıktı: alt bandında renk adı/kodu, site ve telefon bulunan JPEG ("Görseli kaydet", destekleyen telefonlarda "Paylaş"); "Renkleri WhatsApp'tan gönder" renk kodlarını hazır mesaja yazar.
- Kartelada seçilen renk `/renk-dene?set=ral-klasik&hex=6C7C98&ad=…` bağlantısıyla araca taşınır.
- Sınırlar: beyaz duvar–beyaz tavan gibi neredeyse aynı renkteki yüzeyler tek dokunuşta birlikte seçilebilir ("Hariç tut" ile ayrılır); desenli duvar kâğıdı, çok karanlık ya da bulanık fotoğraflarda fırça/silgi gerekir. Ekrandaki RAL ve kartela renkleri yaklaşıktır.
- RAL verisi: `data/colors/ral.json` (RAL Classic, fosforlu tonlar hariç 209 renk, Türkçe adlar). Örnek oda fotoğrafı `public/visualizer/ornek-salon.jpg` — Wikimedia Commons, Shixart1985, **CC BY 2.0** (atıf sayfada gösteriliyor). Kendi iş fotoğraflarınızla değiştirmeniz önerilir.

## Ölçümleme

Google Tag Manager kapsayıcısı `GTM-TMTV6249` tüm sayfalarda yüklenir (`src/components/analytics.tsx`; `NEXT_PUBLIC_GTM_ID` ile değiştirilebilir). Consent Mode v2 açıktır: varsayılan "reddedildi", ziyaretçi çerez bandında "Kabul et" derse güncellenir. Bant LCP'yi bozmasın diye ilk etkileşimde (kaydırma/dokunma/tuş) açılır. `dataLayer`'a gönderilen olaylar:

`phone_click`, `whatsapp_click` (her ikisinde `placement`: dock, header, hero, color-panel…), `calculator_start`, `calculator_estimate`, `color_whatsapp` (renk deneme aracında `placement: visualizer`), `visualizer_photo` (`source`: upload/sample), `visualizer_select`, `visualizer_download`, `visualizer_share`, `lead_submit`.

GTM'de bu olaylar için Google Ads / GA4 dönüşüm etiketleri tanımlayın.

## Instagram akışı

- Yalnızca `NEXT_PUBLIC_INSTAGRAM_URL` → ana sayfada "Takip edin" şeridi.
- `INSTAGRAM_ACCESS_TOKEN` de tanımlıysa → son 8 gönderi (saatlik önbellek). Sahte/temsilî görsel gösterilmez.
- Anahtar: Meta for Developers'ta "Instagram API with Instagram Login" uygulaması, işletme/üretici hesabı, `instagram_business_basic` izni, uzun ömürlü anahtar. **60 günde bir** yenileyin:
  `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…`

## Yayına alma

- Vercel'de sıfır ayarla çalışır. Kendi sunucunuzda: `npm run build && npm start` (Node 20+).
- Alan adı `src/config/site.ts` → `url` (kanonik adresler, sitemap, JSON-LD buradan üretilir).
- Güvenlik başlıkları (`HSTS`, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) `next.config.ts`'te. GTM etiketleri netleşince bir Content-Security-Policy eklenmesi önerilir.
- Yayından sonra: Google Search Console'a `https://boyaustaniz.com/sitemap.xml` gönderin; Google Business Profile'daki ad/telefon/adresin sitedekiyle birebir aynı olduğundan emin olun.

## Yayından önce onaylanması gerekenler

Aşağıdakiler makul varsayımlarla yazıldı; işletme tarafından teyit edilmeli:

1. **E-posta** `info@boyaustaniz.com`, **çalışma saatleri** her gün 08:00–20:00, **garanti süresi** 24 ay (`src/config/site.ts`).
2. **Birim fiyatlar** (`src/lib/pricing.ts`) ve sitedeki örnek teklif tutarları (2+1 eşyalı 85 m² → 31.750 TL; ofis 240 m² → 65.000 TL + KDV).
3. Hizmet sayfalarındaki **taahhüt cümleleri** (ör. "Bir damla bile kaçarsa temizliği bizden", "keşif 20–40 dakika", "bir aksilik olursa en geç bir gün önceden haber veririz").
4. Ödeme koşulları ve KDV yaklaşımı (ev işleri KDV dahil son tutar, iş yeri/bina işleri + KDV).
5. **KVKK ve çerez metinleri**: şirket unvanı, adresi, veri sorumlusu bilgileri eklenmeli ve hukukçuya kontrol ettirilmeli.
6. Renk deneme aracındaki **örnek oda fotoğrafı** lisanslı bir Commons görselidir; işletmenin kendi (izinli) iş fotoğraflarından biriyle değiştirilmesi önerilir: `public/visualizer/ornek-salon.jpg` (≈1.400 px) ve `ornek-salon-kucuk.webp` (480 px), ardından `wall-visualizer.tsx` içindeki atıf satırı kaldırılır.
7. Mahalle listeleri resmi kaynaklardan derlendi; birkaç ilçede yeni kurulan/birleşen mahalleler eksik ya da fazla olabilir (`src/content/districts.ts`).
