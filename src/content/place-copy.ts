/**
 * İlçe ve mahalle sayfalarında kullanılan, yere göre kurulan metinler.
 * Türkçe ek uyumu hatası olmasın diye ad + sabit ek ("Mahallesi'nde", "ilçesinde") kalıbı kullanılır.
 */
import type { District } from "./districts";
import type { QA } from "./services";
import { site } from "@/config/site";
import { hashOf } from "@/lib/places";

const sideLabel = (d: District) => (d.side === "anadolu" ? "Anadolu Yakası" : "Avrupa Yakası");
export { sideLabel };

export function districtMeta(d: District) {
  return {
    title: `${d.name} Boyacı | Ev, Bina ve İş Yeri Boyama | ${site.name}`,
    description: `${d.name} boyacı: eşyalı ve boş daire, dış cephe, merdiven, ofis ve dükkan boyama. Ücretsiz keşif, yazılı sabit fiyat, işçilik garantisi ve temiz teslim.`,
  };
}

export function mahalleMeta(d: District, m: string) {
  // Uzun mahalle adlarında başlık ve açıklama arama sonucunda kesilmesin
  const fullTitle = `${m} Boyacı, ${d.name} | Boya Badana | ${site.name}`;
  const fullDesc = `${d.name} ${m} Mahallesi'nde boya badana: ücretsiz keşif, yazılı sabit fiyat, eşyalara hışır örtü, kenarlara maskeleme ve temiz teslimat. ${site.phone.display}`;
  return {
    title: fullTitle.length <= 70 ? fullTitle : `${m} Boyacı, ${d.name} | ${site.name}`,
    description:
      fullDesc.length <= 165
        ? fullDesc
        : `${d.name} ${m} Mahallesi'nde boya badana: ücretsiz keşif, yazılı sabit fiyat, hışır örtü, maskeleme, temiz teslim.`,
  };
}

const INTROS: ((d: District, m: string) => string)[] = [
  (d, m) =>
    `${m} Mahallesi'nde ev ve iş yeri boyama için önce ücretsiz keşfe geliyoruz. Ölçüyü alıyor, duvarların durumuna bakıyor ve fiyatı yerinde, yazılı olarak veriyoruz. ${d.name} ilçesindeki diğer işlerimizde olduğu gibi teklifte yazan rakam iş bitince değişmez.`,
  (d, m) =>
    `${d.name} ${m} Mahallesi'nde boya badana yaptırmak istiyorsanız size uygun bir keşif günü ayarlıyoruz. Eşyalarınız hışır örtüyle sarılır, kenarlar maskeleme bandıyla kapatılır; iş bittiğinde zemin süpürülmüş ve silinmiş halde teslim edilir.`,
  (d, m) =>
    `${m} Mahallesi'ndeki daireniz, apartmanınızın merdiveni ya da dükkanınız için yazılı ve sabit fiyatlı boya hizmeti veriyoruz. Keşif ücretsizdir ve sizi bağlamaz; ek bir iş çıkarsa ancak sizin onayınızla teklife eklenir. ${d.name} genelinde aynı düzenle çalışıyoruz.`,
  (d, m) =>
    `${d.name} ilçesinin ${m} Mahallesi'nde eşyalı ya da boş daire, tek oda, kapı-kasa ve iş yeri boyama yapıyoruz. Başlangıç ve teslim tarihi teklifte yazar; söz verdiğimiz gün başlıyor, her akşam çalışılan alanı topluyoruz.`,
];

export function mahalleIntro(d: District, m: string): string {
  return INTROS[hashOf(`${d.slug}/${m}`) % INTROS.length](d, m);
}

export function districtFaqs(d: District): QA[] {
  return [
    ...d.faqs,
    {
      q: `${d.name} ilçesinde keşif ücretli mi?`,
      a: `Hayır. ${d.name} dahil İstanbul'un 39 ilçesinde keşif ücretsizdir ve sizi hiçbir şeye bağlamaz. Ölçüyü alır, duvarların durumuna bakar, fiyatı yazılı olarak iletiriz.`,
    },
    {
      q: "Fiyat iş bitince değişir mi?",
      a: "Hayır. Keşifte gördüğümüz her şey yazılı teklife girer; siz yeni bir iş eklemedikçe son ödeme teklifteki rakamdır. Ek iş çıkarsa önce size gösterir, onayınızı yazılı alırız.",
    },
    {
      q: "Boyadan sonra bir sorun çıkarsa ne oluyor?",
      a: `Teslimde ${site.guaranteeMonths / 12} yıl yazılı işçilik garantisi veriyoruz. Uygulamadan kaynaklanan kabarma, dökülme ya da rulo izi gibi bir sorunda gelip yerinde bakar, ücretsiz düzeltiriz.`,
    },
  ];
}

export function mahalleFaqs(d: District, m: string): QA[] {
  const v = hashOf(m) % 2;
  return [
    {
      q: `${m} Mahallesi'ne keşfe geliyor musunuz?`,
      a: `Evet. ${m} Mahallesi'ne ve ${d.name} ilçesinin tüm mahallelerine ücretsiz keşfe geliyoruz. Size uygun günü telefonla ya da WhatsApp'tan ayarlayabilirsiniz.`,
    },
    v === 0
      ? {
          q: "Eşyalı evde boyama yapıyor musunuz?",
          a: "Evet. Eşyaları odanın ortasında toplayıp hışır örtüyle sarıyor, zemini koruma örtüsüyle kaplıyoruz. Oda oda ilerlediğimiz için evin kalanını kullanmaya devam edersiniz.",
        }
      : {
          q: "Boyayı kim alıyor?",
          a: "İsterseniz boyayı biz getiriyoruz; kullanılacak ürünün markası ve adı teklifte yazar. Kendi boyanızı almak isterseniz yalnızca işçilik fiyatı veririz.",
        },
    {
      q: "Fiyat iş bitince değişir mi?",
      a: "Hayır. Keşifte gördüğümüz her şey yazılı teklife girer; siz yeni bir iş eklemedikçe son ödeme teklifteki rakamdır.",
    },
    ...d.faqs.slice(0, 1),
  ];
}
