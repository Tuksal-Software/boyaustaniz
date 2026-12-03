import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "KVKK Aydınlatma Metni",
  description: "Boya Ustanız kişisel verilerin korunması aydınlatma metni: hangi verileri, hangi amaçla ve ne kadar süre işlediğimiz.",
  path: "/kvkk",
});

export default function Page() {
  return (
    <>
      <PageHero crumbs={[{ name: "KVKK aydınlatma metni", href: "/kvkk" }]} title="KVKK aydınlatma metni" size="md" />
      <section className="bg-white">
        <div className="container-x section-y">
          <div className="prose-bu max-w-3xl">
            <p>
              Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) uyarınca, {site.domain} internet sitesi
              üzerinden bizimle paylaştığınız kişisel verilerin nasıl işlendiğini açıklamak için hazırlanmıştır.
            </p>
            <h2>Veri sorumlusu</h2>
            <p>
              {site.legalName}. İletişim: {site.email} · {site.phone.display}
            </p>
            <h2>İşlenen kişisel veriler</h2>
            <ul>
              <li>Keşif ve iletişim formu: ad soyad, telefon numarası, ilçe, istenen hizmet, uygun zaman tercihi ve isteğe bağlı notunuz.</li>
              <li>Fiyat hesaplayıcıdan forma aktarılan tahmini iş bilgileri (alan, malzeme tercihi gibi).</li>
              <li>Telefon ve WhatsApp üzerinden bizimle paylaştığınız mesaj ve fotoğraflar.</li>
              <li>Form güvenliği için geçici olarak kullanılan IP adresi (kötüye kullanımı önlemek amacıyla, kalıcı olarak saklanmaz).</li>
              <li>Çerez onayı vermeniz halinde site kullanımına ilişkin analiz verileri (ayrıntılar Çerez Politikası&apos;nda).</li>
            </ul>
            <h2>İşleme amaçları ve hukuki sebepler</h2>
            <ul>
              <li>Keşif randevusu oluşturmak, sizi aramak ve teklif hazırlamak: bir sözleşmenin kurulmasıyla doğrudan ilgili olması (KVKK m.5/2-c).</li>
              <li>Teklif ve hizmet sürecini yürütmek, garanti taleplerini karşılamak: sözleşmenin ifası ve hukuki yükümlülükler (m.5/2-c, m.5/2-ç).</li>
              <li>Formun kötüye kullanımını önlemek: meşru menfaat (m.5/2-f).</li>
              <li>Analiz ve reklam ölçümü: yalnızca açık rızanız ile (m.5/1).</li>
            </ul>
            <h2>Aktarım</h2>
            <p>
              Talebinizi size en hızlı şekilde ulaştırabilmek için form bilgileri; e-posta ve anlık mesajlaşma altyapısı sağlayan hizmet
              sağlayıcılarımız aracılığıyla ekibimize iletilebilir. Bu sağlayıcıların sunucuları yurt dışında bulunabilir. Verileriniz
              bunun dışında üçüncü kişilerle paylaşılmaz, satılmaz; yalnızca kanunen yetkili kurumların talebi halinde ilgili mevzuat
              çerçevesinde paylaşılabilir.
            </p>
            <h2>Saklama süresi</h2>
            <p>
              Teklif verilmeyen ya da işe dönüşmeyen talepler en geç 1 yıl içinde silinir. Hizmet verilen işlere ait kayıtlar, garanti
              süresi ve yasal saklama yükümlülükleri boyunca saklanır.
            </p>
            <h2>Haklarınız</h2>
            <p>
              KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini ya da silinmesini isteme,
              aktarıldığı kişileri öğrenme ve itiraz etme haklarına sahipsiniz. Taleplerinizi {site.email} adresine iletebilirsiniz;
              en geç 30 gün içinde ücretsiz olarak yanıtlanır.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
