import type { NextConfig } from "next";

/** Tüm yanıtlara eklenen güvenlik başlıkları (CSP, GTM etiketleri netleşince ayrıca eklenmeli) */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/** Derleme ayı (İstanbul saati, "2026-12"): önceden üretilen HTML'deki ay etiketi; tarayıcı güncel aya geçer */
const buildMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit" })
  .format(new Date())
  .slice(0, 7);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BUILD_MONTH: buildMonth },
  // Fotoğraflar destekleyen tarayıcıya AVIF (WebP'den ~%20 küçük), diğerlerine WebP olarak sunulur
  // Genişlikler kaynaklara göre: fotoğraflar en çok 1600 px, en geniş yerleşim ~800 px (2x ekranda 1600)
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1280, 1600],
    imageSizes: [128, 256, 384],
  },
  redirects() {
    // Eşyalı ve boş daire boyama tek "Daire / Ev Boyama" sayfasında birleşti
    return [
      { source: "/ev-boyama/esyali-daire-boyama", destination: "/ev-boyama/daire-boyama", permanent: true },
      // Boş daire bağlantısı hesaplayıcıyı "Boş" seçili açar
      { source: "/ev-boyama/bos-daire-boyama", destination: "/ev-boyama/daire-boyama?furnished=0", permanent: true },
    ];
  },
  headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Renk verisi derleme sırasında üretilir; içerik değişince dosya adı aynı kalır, bu yüzden 1 gün + arka planda yenileme
        source: "/data/colors/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
