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

Harici UI kütüphanesi yoktur; fotoğraflar ve yazı tipi sitenin kendi alan adından sunulur (üçüncü taraf görsel/yazı tipi isteği yok).

## Kurulum

```bash
npm install
cp .env.example .env.local    # değerleri doldurun (hiçbiri zorunlu değil)
npm run dev                   # http://localhost:3000
```

**Form talepleri** ek ayar olmadan sitedeki e-posta adresine (FormSubmit) gönderilir. Yayından sonra formu bir kez kendiniz doldurun: `info.boyaustaniz@gmail.com` adresine gelen **"Activate Form"** e-postasındaki bağlantıya tıklayın; o andan itibaren tüm talepler gelen kutusuna düşer (etkinleştirilene kadar form, müşteriye WhatsApp / telefon seçeneğini gösterir ve talebi sunucu günlüğüne yazar). İsterseniz ek kanal da tanımlayabilirsiniz: `LEAD_WEBHOOK_URL`, `RESEND_API_KEY` + `LEAD_EMAIL_TO` ya da `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (bkz. `.env.example`).

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` / `npm start` | Production derleme (~1.040 sayfa statik üretilir) / sunucu |
| `npm run typecheck` | TypeScript denetimi |
| `npm run lint` | ESLint |
| `npm test` | Birim testleri (fiyat motoru, hesaplayıcı URL durumu, form şeması, renk, ilçe/mahalle verisi, 404 yönlendirmesi, meta uzunlukları, Instagram bölümü, duvar seçme/boyama algoritması, kartela arama) |
| `npm run test:e2e` | Playwright: 20 ana sayfanın açılışı + konsol hatası + yatay taşma, sabit Ara/WhatsApp, hesaplayıcı, form, renk kartelası, renk deneme aracı (örnek odada renge dokun → duvar boyanır, eşyalar değişmez; kendi fotoğrafında dokun → boya / boyalıya dokun → çıkar → baştan başla → kaydet), menüler, 404, erişilebilirlik (axe, WCAG 2.2 AA) — masaüstü ve mobil |
| `npm run test:seo` | Sitemap'teki tüm adresleri tarar: 200, tekil title/açıklama, kanonik, tek H1, JSON-LD, kırık iç bağlantı, görsel alt metni, og:image |
| `npm run test:html` | 27 temsilî sayfanın HTML'ini html-validate ile denetler |
| `npm run lighthouse` | 9 sayfa × mobil/masaüstü Lighthouse (masaüstünde Lighthouse'un resmî masaüstü ön ayarı, PageSpeed Insights ile aynı); eşikler: performans 90, diğerleri 95 |
| `npm run check` | Hepsi sırayla (typecheck → lint → birim → build → e2e → SEO + HTML) |
| `npm run check:perf` | Production sunucusunu açıp Lighthouse çalıştırır |
| `npm run build:colors` | `data/colors/*.json` kartela verisinden `public/data/colors/` ve `src/content/colors-summary.ts` üretir |

`test:seo`, `test:html` ve `lighthouse` çalışan bir production sunucusu bekler (varsayılan `http://localhost:3200`); `scripts/with-server.mjs` bunu otomatik açıp kapatır.

Uçtan uca testler form talebi gönderir; talepler gerçek e-postaya gitmesin diye Playwright sunucuyu kendisi `LEAD_DEV_LOG=1` ile başlatır (port doluysa hata verir). Açık bir sunucuyu kullanmak için `E2E_REUSE=1` verin; o sunucu da `LEAD_DEV_LOG=1` ile başlatılmış olmalı. `E2E_BASE_URL` ile dış bir adrese karşı çalıştırıldığında tam gönderim testi atlanır.

Görsel QA yardımcıları: `scripts/shots.mjs` (tam sayfa ekran görüntüsü), `scripts/shot-el.mjs` (tek öğe), `scripts/find-overflow.mjs` (mobilde yatay taşmaya yol açan öğeyi bulur), `scripts/split.mjs` / `scripts/montage.mjs` (uzun görüntüleri bölme/birleştirme), `scripts/visualizer-tune.mjs` (renk deneme algoritmasını gerçek bir fotoğrafta dener: `NODE_NO_WARNINGS=1 node scripts/visualizer-tune.mjs oda.jpg cikti.jpg 6C7C98 0.5 0.3,0.4 -0.5,0.05` — `x,y` dokunuş oranı, `-` hariç tut).

## Sayfa yapısı

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa: hero (maskeleme/örtü/temiz teslim), söz, hizmetler, koruma düzeni, hızlı fiyat, süreç, kurumsal, kartela, Instagram, ilçeler, SSS |
| `/ev-boyama`, `/bina-boyama`, `/is-yeri-boyama` | Kategori sayfaları |
| `/{kategori}/{hizmet}` | 9 hizmet açılış sayfası (daire/ev — eşyalı ya da boş, tek oda, kapı-kasa-süpürgelik, mutfak dolabı, dış cephe, merdiven, ofis, mağaza, kafe-restoran). İş yeri sayfalarında **mesai dışı/hafta sonu** ve **faturalı/sözleşmeli** vurgusu |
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
| Birim fiyatlar, katsayılar (fiyat kartındaki ay etiketi, ör. "Aralık 2026", her ay kendiliğinden güncellenir) | `src/lib/pricing.ts` (değişiklikten sonra `npm test`) |
| Hizmet metinleri, kapsam, SSS, süreler | `src/content/services.ts`, `src/content/catalog.ts` |
| İlçe tanıtımları, mahalle listeleri, ustadan notlar | `src/content/districts.ts` |
| Mahalle sayfası şablon metinleri | `src/content/place-copy.ts` |
| Ana sayfa metinleri | `src/content/home.ts`, `src/app/page.tsx` |
| Kartela verisi | `data/colors/*.json` → `npm run build:colors` |

`src/app/sitemap.ts` içindeki `CONTENT_UPDATED` tarihini içerik güncellemelerinde ilerletin.

## Renk deneme aracı (`/renk-dene`)

- Fotoğraf **tarayıcıda** işlenir; sunucuya gönderilmez, depolanmaz (KVKK açısından veri işleme yok). Yapay zekâ modeli ya da dış servis kullanılmaz.
- **Örnek oda** (varsayılan): sayfa açılınca örnek oda gelir; kullanıcı yalnızca renge dokunur, duvarlar anında boyanır. Duvarlar önceden elle ayıklanmış bir kapsama haritasından gelir (`public/visualizer/ornek-oda-duvar.png`, 0–255 gri, fotoğrafla aynı boyut); tavan, tablo, TV, lamba ve koltuk boyanmaz. Fotoğraf `public/visualizer/ornek-oda.jpg` (Pexels #7587735, Pexels lisansı: ücretsiz ticari kullanım, atıf gerekmez). Fotoğrafı değiştirirseniz maskeyi de aynı boyutta yeniden üretin.
- **Kendi fotoğrafı**: "Kendi odanızla deneyin" → boş yere dokunmak o duvarı boyar (Lab renk uzayında bölge büyütme, kenar engeli), boyanmış yere dokunmak orayı çıkarır (kenar ağırlıklı jeodezik ayırma; sınır en belirgin köşeye oturur). Boyadığı noktaya (çapraz uzunluğun %7'si içinde) tekrar dokunmak o boyamayı tümden geri alır; yalnızca sınır gerçek bir kenara oturuyorsa (ör. taşan tavan) bölme yapılır. "Baştan başla" sıfırlar. Araç çubuğu, fırça/silgi, seçim payı ve önce/sonra yoktur (müşteri revizesi: sade kullanım). Algoritma `src/lib/wall-paint.ts`; boyamada fotoğrafın ışık-gölge haritası korunur (doğrusal ışıkta çarpım). 1.100–1.400 px'te dokunuş başına ~0,1 sn.
- Çıktı: alt bandında renk adı/kodu, site ve telefon bulunan JPEG ("Görseli kaydet", destekleyen telefonlarda "Paylaş"); "Rengi WhatsApp'tan gönder" renk kodunu hazır mesaja yazar.
- Kartelada seçilen renk `/renk-dene?set=ral-klasik&hex=6C7C98&ad=…` bağlantısıyla araca taşınır ve örnek odaya hemen uygulanır.
- Sınırlar: kendi fotoğrafında beyaz duvar–beyaz tavan gibi neredeyse aynı renkteki yüzeyler tek dokunuşta birlikte seçilebilir (taşan yere dokunarak ayrılır; tavan çok parçalıysa birkaç dokunuş gerekebilir, en kolayı "Baştan başla"); desenli duvar kâğıdı, çok karanlık ya da bulanık fotoğraflarda sonuç kusurlu olabilir. Ekrandaki RAL ve kartela renkleri yaklaşıktır.
- RAL verisi: `data/colors/ral.json` (RAL Classic, fosforlu tonlar hariç 209 renk, Türkçe adlar).

## Ölçümleme

Google Tag Manager kapsayıcısı `GTM-TMTV6249` tüm sayfalarda yüklenir (`src/components/analytics.tsx`; `NEXT_PUBLIC_GTM_ID` ile değiştirilebilir). Consent Mode v2 açıktır: varsayılan "reddedildi", ziyaretçi çerez bandında "Kabul et" derse güncellenir. Bant LCP'yi bozmasın diye ilk etkileşimde (kaydırma/dokunma/tuş) açılır. `dataLayer`'a gönderilen olaylar:

`phone_click`, `whatsapp_click` (her ikisinde `placement`: dock, header, hero, color-panel…), `calculator_start`, `calculator_estimate`, `color_whatsapp` (renk deneme aracında `placement: visualizer`), `visualizer_photo` (`source`: upload/sample), `visualizer_select`, `visualizer_download`, `visualizer_share`, `lead_submit`.

GTM'de bu olaylar için Google Ads / GA4 dönüşüm etiketleri tanımlayın.

## Instagram akışı

- Yalnızca `NEXT_PUBLIC_INSTAGRAM_URL` → ana sayfada "Takip edin" şeridi.
- `INSTAGRAM_ACCESS_TOKEN` de tanımlıysa → son 8 gönderi (saatlik önbellek). Sahte/temsilî görsel gösterilmez.
- Anahtar: Meta for Developers'ta "Instagram API with Instagram Login" uygulaması, işletme/üretici hesabı, `instagram_business_basic` izni, uzun ömürlü anahtar. **60 günde bir** yenileyin:
  `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=…`

## Fotoğraflar

Her hizmet, kategori ve koruma adımının kendi fotoğrafı vardır; eşleme ve alternatif metinler `src/content/photos.ts`'te. Dosyalar `src/assets/foto/` altında, 1600×1067 (3:2) JPEG; `next/image` sayfaya göre WebP/AVIF ve uygun genişlikte sunar, bulanık ön izleme otomatik üretilir. Kartlarda 2:1 / 16:10 kırpılır; konu kadrajın ortasında olmalı.

| Dosya | Nerede | Pexels # |
| --- | --- | --- |
| `hizmet/daire-boyama.jpg` | Daire / Ev Boyama | 6474471 |
| `hizmet/tek-oda-ve-vurgu-duvari.jpg` | Tek Oda ve Vurgu Duvarı | 7587859 |
| `hizmet/kapi-kasa-supurgelik-boyama.jpg` | Kapı, Kasa ve Süpürgelik | 1566994 |
| `hizmet/mutfak-dolabi-boyama.jpg` | Mutfak Dolabı | 10117731 |
| `hizmet/dis-cephe-boyama.jpg` | Dış Cephe | 32009173 |
| `hizmet/apartman-merdiven-boyama.jpg` | Apartman Merdiven ve Ortak Alan | 11660580 |
| `hizmet/ofis-boyama.jpg` | Ofis | 3958959 |
| `hizmet/magaza-dukkan-boyama.jpg` | Mağaza ve Dükkân | 8386651 |
| `hizmet/kafe-restoran-boyama.jpg` | Kafe ve Restoran | 2067638 |
| `kategori/ev-boyama.jpg` · `bina-boyama.jpg` · `is-yeri-boyama.jpg` | Kategori sayfaları | 5691471 · 13714499 · 8606292 |
| `koruma/toplama-ve-ortme.jpg` · `zemin-koruma.jpg` · `maskeleme.jpg` · `temiz-teslim.jpg` | "Önce koruma. Sonra boya." | 7218525 · 7217935 · 7217966 · 6835109 |
| `kurumsal.jpg` | Kurumsal (iş yeri) bölümü | 3778622 |
| `kesif.jpg` | Ücretsiz keşif sayfası | 4981801 |

Kendi fotoğrafınızı koymak için aynı adla 3:2 bir JPEG (≥1600 px genişlik) yükleyip yeniden derlemeniz yeterli. Alternatif metni sahneye göre `photos.ts`'te güncelleyin; fotoğraf işletmenin kendi ekibini gösteriyorsa bunu metinde belirtebilirsiniz.

## Yayına alma

- Vercel'de sıfır ayarla çalışır. Kendi sunucunuzda: `npm run build && npm start` (Node 20+).
- Alan adı `src/config/site.ts` → `url` (kanonik adresler, sitemap, JSON-LD buradan üretilir).
- Güvenlik başlıkları (`HSTS`, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) `next.config.ts`'te. GTM etiketleri netleşince bir Content-Security-Policy eklenmesi önerilir.
- Yayından sonra: Google Search Console'a `https://boyaustaniz.com/sitemap.xml` gönderin; Google Business Profile'daki ad/telefon/adresin sitedekiyle birebir aynı olduğundan emin olun.

## Yayından önce onaylanması gerekenler

Aşağıdakiler makul varsayımlarla yazıldı; işletme tarafından teyit edilmeli:

1. **E-posta** `info.boyaustaniz@gmail.com`, **çalışma saatleri** her gün 08:00–20:00, **garanti süresi** 24 ay (`src/config/site.ts`).
2. **Birim fiyatlar** (`src/lib/pricing.ts`) ve sitedeki örnek teklif tutarları (2+1 eşyalı 85 m² → 31.750 TL; ofis 240 m² → 65.000 TL + KDV).
3. Hizmet sayfalarındaki **taahhüt cümleleri** (ör. "Bir damla bile kaçarsa temizliği bizden", "keşif 20–40 dakika", "bir aksilik olursa en geç bir gün önceden haber veririz").
4. Ödeme koşulları ve KDV yaklaşımı (ev işleri KDV dahil son tutar, iş yeri/bina işleri + KDV).
5. **KVKK ve çerez metinleri**: şirket unvanı, adresi, veri sorumlusu bilgileri eklenmeli ve hukukçuya kontrol ettirilmeli.
6. Sitedeki **fotoğraflar** (hizmet kartları, hizmet/kategori sayfaları, koruma adımları, kurumsal bölüm, keşif sayfası ve renk deneme aracının örnek odası) Pexels'ten seçilmiş konuya özel gerçek fotoğraflardır (Pexels lisansı: ücretsiz ticari kullanım, atıf gerekmez). İşletmenin kendi iş fotoğrafları geldikçe aynı adla değiştirilmesi önerilir (bkz. "Fotoğraflar").
7. Mahalle listeleri resmi kaynaklardan derlendi; birkaç ilçede yeni kurulan/birleşen mahalleler eksik ya da fazla olabilir (`src/content/districts.ts`).
