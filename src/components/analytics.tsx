import Script from "next/script";
import { CONSENT_KEY } from "@/lib/consent";
import { ConsentBanner } from "./consent-banner";

/** Boya Ustanız GTM kapsayıcısı. NEXT_PUBLIC_GTM_ID ile başka bir kapsayıcıya çevrilebilir. */
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-TMTV6249";

/**
 * Google Tag Manager (sayfa başına tek etiket, tüm sayfalarda kök layout'tan).
 * Google Consent Mode v2: varsayılan "reddedildi"; ziyaretçi onay verirse güncellenir.
 * Hidrasyondan hemen sonra (afterInteractive) yüklenir: reklamdan gelip hızlıca arayan
 * ziyaretçinin dönüşümü sayfa tamamen yüklenmeden de ölçülür.
 */
export function Analytics() {
  if (!GTM_ID) return null;
  return (
    <>
      {/* Onay varsayılanı GTM'den önce, satır içi ve senkron çalışmalı */}
      <script
        id="consent-default"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
try{if(localStorage.getItem('${CONSENT_KEY}')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}`,
        }}
      />
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <ConsentBanner />
    </>
  );
}
