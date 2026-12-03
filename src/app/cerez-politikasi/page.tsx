import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Çerez Politikası",
  description: "Boya Ustanız sitesinde kullanılan çerezler ve benzeri teknolojiler, amaçları ve tercihlerinizi nasıl yönetebileceğiniz.",
  path: "/cerez-politikasi",
});

export default function Page() {
  return (
    <>
      <PageHero crumbs={[{ name: "Çerez politikası", href: "/cerez-politikasi" }]} title="Çerez politikası" size="md" />
      <section className="bg-white">
        <div className="container-x section-y">
          <div className="prose-bu max-w-3xl">
            <p>
              {site.domain} olarak sitemizi hızlı ve sade tutuyoruz. Zorunlu olmayan hiçbir çerez, siz onay vermeden çalışmaz.
            </p>
            <h2>Zorunlu kayıtlar</h2>
            <p>
              Çerez tercihinizi hatırlamak için tarayıcınızın yerel depolama alanına tek bir kayıt (&quot;bu-consent&quot;) yazılır. Fiyat
              hesaplayıcı, seçimlerinizi yalnızca adres çubuğunda tutar; sunucumuza kaydetmez.
            </p>
            <h2>Analiz ve reklam çerezleri</h2>
            <p>
              Onay vermeniz halinde, sitenin nasıl kullanıldığını anlamak ve reklamlarımızın etkisini ölçmek için Google Tag Manager
              aracılığıyla Google Analytics ve Google Ads çerezleri kullanılabilir. Onay vermezseniz bu çerezler yüklenmez; Google
              Consent Mode ile yalnızca çerezsiz, anonim sinyaller gönderilebilir.
            </p>
            <h2>Tercihinizi değiştirme</h2>
            <p>
              Tarayıcınızın ayarlarından çerezleri ve site verilerini silerek tercihinizi sıfırlayabilirsiniz; sitemizi bir sonraki
              ziyaretinizde size yeniden sorulur.
            </p>
            <h2>İletişim</h2>
            <p>Sorularınız için: {site.email}</p>
          </div>
        </div>
      </section>
    </>
  );
}
