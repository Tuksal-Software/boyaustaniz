import Script from "next/script";
import { ConsentBanner } from "./consent-banner";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * Google Tag Manager — yalnızca NEXT_PUBLIC_GTM_ID tanımlıysa yüklenir.
 * Google Consent Mode v2: varsayılan "reddedildi"; ziyaretçi onay verirse güncellenir.
 * Sayfa hızını korumak için etkileşim sonrası (lazyOnload) yüklenir.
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
try{if(localStorage.getItem('bu-consent')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}`,
        }}
      />
      <Script id="gtm" strategy="lazyOnload">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <ConsentBanner />
    </>
  );
}
