/** Hizmet ve kategori sayfalarının metinleri. */
import type { CategorySlug, ServiceSlug } from "./catalog";

export type QA = { q: string; a: string };
export type Service = {
  slug: ServiceSlug;
  category: CategorySlug;
  name: string;          // "Eşyalı Daire Boyama"
  shortName: string;     // "Eşyalı daire" (for chips/menus, ≤ 22 chars)
  menuDescription: string; // ≤ 60 chars, shown under the name in the mega menu
  metaTitle: string;
  metaDescription: string;
  h1: string;            // can equal name or be slightly richer, ≤ 48 chars
  lead: string;          // hero subheadline, 1–2 sentences, ≤ 200 chars
  protection: [string, string, string]; // 3 short first-screen protection points (≤ 34 chars each)
  promise: { title: string; text: string }; // "işin arkasındayız" offer: guarantee + no surprise cost
  fears: { fear: string; answer: string }[]; // exactly 4
  includes: string[];    // 6–8 items included in the price, each ≤ 70 chars
  extras: string[];      // 3–5 optional add-ons, each ≤ 60 chars
  steps: { title: string; text: string }[]; // exactly 5
  details: { title: string; text: string }[]; // exactly 3
  duration: string;      // one sentence, realistic typical duration
  faqs: QA[];            // exactly 6
  b2b: boolean;          // true for ofis, mağaza, kafe
};
export type Category = {
  slug: CategorySlug;
  name: string;          // "Ev Boyama"
  metaTitle: string; metaDescription: string;
  h1: string; lead: string;
  intro: string;         // 2 paragraphs separated by \n\n
  faqs: QA[];            // exactly 4
};

export const categories: Category[] = [
  {
    slug: "ev-boyama",
    name: "Ev Boyama",
    metaTitle: "Ev Boyama İstanbul | Eşyalı ve Boş Daire | Boya Ustanız",
    metaDescription: "İstanbul'da ev boyama ve badana: ücretsiz keşif, yazılı sabit teklif, eşyalara hışır örtü, maskeleme ve temiz teslimat. Sürpriz maliyet yok, iş garantili.",
    h1: "İstanbul'da Ev Boyama ve Badana",
    lead: "Eşyalı ya da boş daire, tek oda ya da mutfak dolabı. Eşyalarınızı örtüyor, kenarları bantlıyor, işi süpürülmüş zeminle ve yazılı garantiyle teslim ediyoruz.",
    intro: "Ev boyatırken insanın aklındaki asıl soru boyanın rengi değil, evinin ne halde teslim edileceğidir. Koltuğa damla düşer mi, parkede iz kalır mı, usta dediği gün gelir mi, fiyat iş bitince değişir mi? Biz işe bu sorulardan başlıyoruz. Her evde önce ücretsiz keşif yapıyor, gördüğümüz her şeyi yazılı ve sabit bir teklife döküyoruz.\n\nBoyamaya başlamadan önce eşyalar ortaya toplanıp hışır örtüyle sarılır, zemin kaplanır, kenarlar maskeleme bandıyla kapatılır, priz ve anahtar kapakları sökülür. Çatlaklar macunlanır, gereken yüzeylere astar atılır, duvarlar iki kat boyanır. Her akşam alan toparlanır. İş bittiğinde evi sizinle birlikte gezip temiz teslim ediyor, yazılı işçilik garantisi veriyoruz.",
    faqs: [
      {
        q: "Ev boyama fiyatı nasıl belirleniyor?",
        a: "Fiyatı boyanacak alanın metrajı, tavanın dahil olup olmadığı, duvarlardaki tamir ihtiyacı, renk değişimi ve seçilen boya ürünü belirler. Bunları ücretsiz keşifte yerinde görüp yazılı teklife döküyoruz. Siz yeni bir iş eklemedikçe teklifteki rakam değişmez.",
      },
      {
        q: "Eşyalı evde mi, boş evde mi boyatmak daha iyi?",
        a: "Boş ev daha hızlı biter, ama eşyalı evde boyama da sorun değildir. Eşyalı evde oda oda ilerliyor, mobilyaları örtüyor ve her akşam yaşanabilir bir alan bırakıyoruz. Taşınma planınız varsa boyayı eşyalar gelmeden yaptırmak zaman kazandırır.",
      },
      {
        q: "Boya markasını ve rengini ben seçebilir miyim?",
        a: "Evet. Filli Boya gibi bilinen markaların kartelasından renginizi seçebilirsiniz. Keşifte odanın ışığına ve kullanımına göre ürün önerimizi de söylüyoruz. Kullanılacak ürün teklifte açıkça yazılır.",
      },
      {
        q: "İşçilik garantisi nasıl işliyor?",
        a: "Teslimde size yazılı işçilik garantisi veriyoruz. Uygulamadan kaynaklanan kabarma, dökülme, rulo izi ya da tutmayan boya gibi bir sorun görürseniz bizi aramanız yeterli. Gelip yerinde bakar, ücretsiz düzeltiriz.",
      },
    ],
  },
  {
    slug: "bina-boyama",
    name: "Bina Boyama",
    metaTitle: "Bina Boyama İstanbul | Dış Cephe ve Merdiven | Boya Ustanız",
    metaDescription: "İstanbul'da bina boyama: dış cephe, apartman merdiveni ve ortak alanlar. Yönetime yazılı teklif, sakinlere duyuru, iş güvenliği, faturalı ve garantili hizmet.",
    h1: "Apartman ve Bina Boyama",
    lead: "Dış cephe, merdiven ve ortak alan boyasını yönetim kararından teslime kadar planlı yürütüyoruz. Sakinlere duyuru, iş güvenliği, faturalı hizmet, yazılı garanti.",
    intro: "Bina boyasında karşınızdaki müşteri tek bir kişi değil, bütün bir apartmandır. Yöneticinin elinde toplantıda savunabileceği net bir teklif olmalı, sakinler de ne zaman ve nerede çalışılacağını bilmeli. Bu yüzden keşiften sonra metrajı, tamir kalemlerini, kullanılacak ürünü ve iş programını yazılı olarak hazırlıyor, yönetim planınıza uygun karar sürecine hazır şekilde iletiyoruz.\n\nÇalışma başlamadan sakinlere tarih ve saatleri içeren bir duyuru asılır. Dış cephede iskele ya da iple erişim iş güvenliği önlemleriyle kurulur, pencereler ve balkonlar örtülür. Merdivende basamaklar ve daire kapıları korunur, geçiş yolu her akşam temiz bırakılır. İş faturalı yapılır ve yönetimle birlikte yapılan teslim kontrolünün ardından yazılı işçilik garantisiyle kapanır.",
    faqs: [
      {
        q: "Bina boyası için kimin kararı gerekir?",
        a: "Dış cephe, merdiven ve ortak alanlar tüm kat maliklerinin ortak kullanımındadır. Boyama kararı genellikle yönetim planınıza göre yönetici ya da kat malikleri kurulu tarafından alınır. Toplantıdan önce yazılı teklifimizi iletiyoruz, böylece karar net bir rakam üzerinden verilir.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Apartman ve site yönetimlerine faturalı hizmet veriyoruz. İstenirse kapsam, takvim, ödeme ve garanti koşullarını içeren bir sözleşme de yapıyoruz.",
      },
      {
        q: "Sakinler çalışma sırasında nasıl bilgilendiriliyor?",
        a: "Başlangıçtan önce tarihleri, çalışma saatlerini ve dikkat edilmesi gerekenleri içeren bir duyuru metni hazırlıyoruz. Dış cephede pencere ve balkon kullanımı, merdivende ıslak boyalı bölümler gün gün bildirilir.",
      },
      {
        q: "İş güvenliği nasıl sağlanıyor?",
        a: "Yüksekte çalışırken emniyet kemeri ve sağlam kurulup sabitlenmiş iskele ya da uygun ip erişim ekipmanı kullanıyoruz. Çalışma alanının altı şeritle ayrılır, yaya ve araç geçişi kontrol altında tutulur.",
      },
    ],
  },
  {
    slug: "is-yeri-boyama",
    name: "İş Yeri Boyama",
    metaTitle: "İş Yeri Boyama İstanbul | Mesai Dışı Çalışma | Boya Ustanız",
    metaDescription: "İstanbul'da iş yeri boyama: ofis, mağaza, kafe ve restoranlar için mesai dışı, gece veya hafta sonu çalışma. Faturalı, sözleşmeli hizmet, sürpriz maliyet yok.",
    h1: "Ofis ve İş Yeri Boyama",
    lead: "Ofis, mağaza ve restoranları mesai saatleri dışında, gece ya da hafta sonu boyuyoruz. Faturalı ve sözleşmeli hizmet, iş akışınızı durdurmadan.",
    intro: "İş yerinde boya, işin kendisinden çok zamanlamayla ilgilidir. Ofis çalışanları sabah masasına dönebilmeli, mağaza kepengini açabilmeli, restoran akşam servisini yapabilmelidir. Bu yüzden çalışmayı mesai dışına, geceye ya da hafta sonuna yerleştiriyor, büyük alanlarda işi etaplara bölüyoruz. Her etabın sonunda alan temizlenmiş ve kullanılabilir halde teslim edilir.\n\nKurumsal müşterilerimizle faturalı ve sözleşmeli çalışıyoruz. Kapsam, çalışma saatleri, teslim tarihi ve fiyat yazılı teklifte ve sözleşmede yer alır. Siz yeni bir alan eklemedikçe fatura teklifle aynıdır. Masalar, raflar ve cihazlar örtülür, zeminler kaplanır, iş yazılı işçilik garantisiyle teslim edilir.",
    faqs: [
      {
        q: "Mesai dışı çalışma ek ücretli mi?",
        a: "Çalışma saatleri keşifte belirlenir ve teklif buna göre hazırlanır. Gece ya da hafta sonu çalışma baştan fiyata dahildir. İş sırasında ayrıca ücret çıkmaz.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Tüm iş yeri projelerinde fatura kesiyor, kapsam, takvim, ödeme ve garanti koşullarını içeren sözleşme yapıyoruz. Teklifi satın alma sürecinize uygun biçimde iletebiliriz.",
      },
      {
        q: "Büyük bir ofisi ya da mağazayı nasıl bölüyorsunuz?",
        a: "Alanı bölümlere ayırıp her bölümü bir gecede ya da bir hafta sonunda bitirecek şekilde planlıyoruz. Her etabın sonunda alan temizlenmiş, eşyalar yerine konmuş ve havalandırılmış olarak teslim edilir.",
      },
      {
        q: "Plaza ya da AVM'de çalışma izni gerekiyor mu?",
        a: "Çoğu plaza ve AVM, mesai dışı tadilat için ekip listesi ve çalışma saatleri ister. Bu bilgileri hazırlıyor, izin sürecini sizinle birlikte yürütüyoruz.",
      },
    ],
  },
];

export const services: Service[] = [
  // 1. EŞYALI DAİRE
  {
    slug: "esyali-daire-boyama",
    category: "ev-boyama",
    name: "Eşyalı Daire Boyama",
    shortName: "Eşyalı daire",
    menuDescription: "Eşyalar örtülür, oda oda ilerlenir, temiz teslim",
    metaTitle: "Eşyalı Daire Boyama İstanbul | Temiz Teslim | Boya Ustanız",
    metaDescription: "İstanbul'da eşyalı daire boyama: eşyalar ortaya toplanıp hışır örtüyle sarılır, kenarlar bantlanır, oda oda temiz teslim. Ücretsiz keşif, sabit teklif.",
    h1: "İstanbul'da Eşyalı Daire Boyama",
    lead: "Siz evde yaşamaya devam ederken boyuyoruz. Eşyalar ortaya toplanıp hışır örtüyle sarılır, her oda süpürülmüş ve yerleşilebilir halde teslim edilir.",
    protection: ["Eşyalar hışır örtüyle sarılır", "Kenarlar maskeleme bandıyla", "Her akşam süpürülmüş zemin"],
    promise: {
      title: "Yazılı teklif, yazılı garanti",
      text: "Keşifte gördüğümüz her şeyi yazılı teklife döküyoruz; iş bittiğinde fatura aynı rakamı gösterir. Siz yeni bir iş eklemedikçe fiyat değişmez. Teslimden sonra kabarma, dökülme ya da rulo izi gibi işçilik kaynaklı bir sorun çıkarsa yazılı işçilik garantisi kapsamında gelip düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Koltuklarım, halım, parkem boya olur mu?",
        answer: "Mobilyalar odanın ortasında toplanıp hışır örtüyle tamamen sarılır, zemin koruma örtüsüyle kaplanır. Halılar mümkünse rulo yapılıp kaldırılır.",
      },
      {
        fear: "Ev günlerce toz ve koku içinde mi kalacak?",
        answer: "Oda oda ilerliyor, her akşam çalışılan alanı süpürüp topluyoruz. Kokusu düşük su bazlı iç cephe boyaları kullanıyoruz; havalandırınca kısa sürede dağılır.",
      },
      {
        fear: "Usta söylediği gün gelmezse ne olacak?",
        answer: "Başlangıç tarihi ve tahmini süre yazılı teklifte yer alır. Bir aksilik olursa sizi sabah kapıda bekletmez, önceden telefonla haber veririz.",
      },
      {
        fear: "Sonradan 'şu da çıktı' deyip fiyatı artırırlar mı?",
        answer: "Çatlak, rutubet izi ve macun gerektiren yüzeyler keşifte not edilir ve baştan fiyata dahil edilir. Siz yeni bir iş eklemedikçe teklif değişmez.",
      },
    ],
    includes: [
      "Ücretsiz yerinde keşif ve yazılı sabit teklif",
      "Eşyaların ortaya toplanıp hışır örtüyle sarılması",
      "Zemine koruma örtüsü, kenarlara maskeleme bandı",
      "Priz ve anahtar kapaklarının sökülüp geri takılması",
      "Kılcal çatlak ve deliklerin macunlanması, zımpara",
      "Gereken yüzeylere astar, duvar ve tavana 2 kat boya",
      "Günlük toparlama ve iş sonu detaylı temizlik",
      "Sizinle birlikte oda oda teslim kontrolü",
    ],
    extras: [
      "Kapı, kasa ve süpürgelik boyama",
      "Kalorifer peteği ve boruların boyanması",
      "Rutubet ve küf lekesine özel astar uygulaması",
      "Tek duvarda vurgu rengi",
    ],
    steps: [
      {
        title: "Keşif ve yazılı teklif",
        text: "Evi birlikte geziyor, duvarların durumunu ve metrajı not alıyoruz. Yazılı ve sabit teklifi kısa süre içinde size iletiyoruz.",
      },
      {
        title: "Eşyaları toplayıp örtme",
        text: "Mobilyalar odanın ortasına alınıp hışır örtüyle sarılır, zemin koruma örtüsüyle kaplanır. Priz kapakları sökülür, kenarlar bantlanır.",
      },
      {
        title: "Yüzey hazırlığı",
        text: "Çatlaklar ve dübel delikleri alçı ya da macunla kapatılıp zımparalanır. Lekeli ya da yeni macunlanmış yüzeylere astar atılır.",
      },
      {
        title: "Oda oda 2 kat boya",
        text: "Tavan ve duvarlar iki kat boyanır. Bir oda bitmeden diğerine geçmiyoruz; böylece evin geri kalanını kullanmaya devam edersiniz.",
      },
      {
        title: "Temizlik ve teslim",
        text: "Bantlar ve örtüler toplanır, zemin süpürülür, eşyalar yerine konur. Her odayı sizinle birlikte kontrol ederek teslim ediyoruz.",
      },
    ],
    details: [
      {
        title: "Oda oda ilerleme planı",
        text: "İşe genellikle en az kullanılan odadan başlıyoruz. Yatak odası mümkünse aynı gün bitirilir ve akşam uyuyabileceğiniz halde bırakılır. Mutfak ve banyo gibi her gün kullanılan alanların saat planını sizinle birlikte yapıyoruz. Böylece boyama sürerken evden ayrılmanız gerekmez.",
      },
      {
        title: "Hangi odaya hangi boya",
        text: "Yaşam alanlarında silinebilir, düşük kokulu su bazlı iç cephe boyaları öneriyoruz. Mutfak ve banyoda buhara ve yağ lekesine dayanıklı ürünler kullanılır, tavanlarda leke göstermeyen mat tavan boyası tercih edilir. Rengi Filli Boya gibi bilinen markaların kartelasından seçebilirsiniz. Kullanılacak ürünün adı teklifte açıkça yazılır.",
      },
      {
        title: "Eşyalar nasıl korunuyor",
        text: "Koltuk, yatak ve masa gibi büyük eşyalar odanın ortasında toplanır ve hışır örtüyle tamamen sarılır. Parke ve laminat zeminler koruma örtüsüyle kaplanır, örtülerin kenarı bantla sabitlenir ki ayağa takılıp kaymasın. Televizyon ve bilgisayar gibi cihazlar zımpara tozuna karşı ayrıca örtülür. İçi dolu vitrin ve kitaplıkları yerinden oynatmadan önce sizinle konuşuyoruz.",
      },
    ],
    duration: "2+1 eşyalı bir daire, duvarların durumuna göre genellikle 2–3 iş gününde temiz teslim edilir.",
    faqs: [
      {
        q: "Boyama sırasında evde kalabilir miyiz?",
        a: "Evet. Oda oda ilerlediğimiz için evin kalanını kullanmaya devam edersiniz. Su bazlı boyaların kokusu düşüktür, pencereleri açık tutmak çoğu zaman yeterlidir. Evde bebek, hamile ya da astımlı biri varsa keşifte söyleyin, planı ona göre yaparız.",
      },
      {
        q: "Eşyaları bizim mi toplamamız gerekiyor?",
        a: "Hayır, mobilyaları ortaya toplamak ve örtmek ekibimizin işi. Sizden yalnızca vitrin ve kitaplık gibi içi dolu dolaplardaki kırılabilir eşyaları ve duvardaki tablo, çerçeve gibi kişisel eşyaları kaldırmanızı rica ediyoruz.",
      },
      {
        q: "Fiyat neye göre belirleniyor?",
        a: "Boyanacak alanın metrajı, tavanın dahil olup olmadığı, duvarlardaki çatlak ve leke durumu, renk değişimi ve seçilen boya ürünü fiyatı belirler. Bunları keşifte yerinde görüp yazılı teklife döküyoruz. Teklifteki rakam, siz kapsam eklemedikçe değişmez.",
      },
      {
        q: "Koyu renkten açık renge geçersek ne olur?",
        a: "Koyu bir rengi açık renkle iki katta kapatmak her zaman mümkün olmaz. Bu durumda önce örtücü astar atıyor, ardından iki kat boya uyguluyoruz. Bu ihtiyaç keşifte belirlenir ve teklife baştan yazılır; işin ortasında ek ücret olarak çıkmaz.",
      },
      {
        q: "Duvardaki rutubet lekeleri ne olacak?",
        a: "Önce lekenin kaynağına bakıyoruz. Aktif bir su kaçağı varsa boyamadan önce giderilmesi gerekir, yoksa leke kısa sürede geri gelir. Kuru ve eski lekelerde leke kapatıcı astar uygulayıp üzerine boya yapıyoruz.",
      },
      {
        q: "İşçilik garantisi neyi kapsıyor?",
        a: "Uygulamadan kaynaklanan kabarma, dökülme, fırça ve rulo izi ya da tutmayan boya gibi sorunları kapsar. Teslimden sonra böyle bir durum görürseniz arayın; gelip yerinde bakar ve ücretsiz düzeltiriz. Garanti koşulları teslimde size yazılı olarak verilir.",
      },
    ],
    b2b: false,
  },

  // 2. BOŞ DAİRE
  {
    slug: "bos-daire-boyama",
    category: "ev-boyama",
    name: "Boş Daire Boyama",
    shortName: "Boş daire",
    menuDescription: "Taşınma ve kiraya verme öncesi hızlı, anahtar teslim",
    metaTitle: "Boş Daire Boyama İstanbul | Anahtar Teslim | Boya Ustanız",
    metaDescription: "İstanbul'da boş daire boyama: taşınma veya kiraya verme öncesi hızlı, anahtar teslim iş. Zemin ve kapılar korunur, temiz teslim. Ücretsiz keşif, sabit teklif.",
    h1: "Boş Daire Boyama, Anahtar Teslim",
    lead: "Taşınmadan ya da kiracı girmeden önce daireyi hızlıca boyuyoruz. Zemin, kapı ve dolaplar korunur; anahtarı süpürülmüş, oturmaya hazır bir evle geri alırsınız.",
    protection: ["Zemin koruma kartonuyla kaplanır", "Kapı, pencere, dolap bantlanır", "Süpürülmüş, oturulabilir teslim"],
    promise: {
      title: "Teslim tarihi ve fiyat yazılı",
      text: "Boş dairede en çok ihtiyaç duyulan şey zaman ve öngörülebilirlik. Başlangıç ve teslim tarihini, kapsamı ve fiyatı yazılı teklife yazıyoruz; siz yeni bir iş eklemedikçe rakam değişmez. Teslimden sonra işçilik kaynaklı bir sorun çıkarsa yazılı işçilik garantisiyle gelip düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Ben işteyken evde ne yapıldığını nasıl bileceğim?",
        answer: "Anahtarı aldığımız günden itibaren tek bir sorumlu kişiyle iletişimde olursunuz. Gün sonunda nerede kaldığımızı telefonla ya da mesajla bildiriyoruz.",
      },
      {
        fear: "Kiracı girecek, tarih kaçarsa ne yaparım?",
        answer: "Teslim tarihini keşifte birlikte belirleyip yazılı teklife ekliyoruz. Bir aksilik olursa son güne bırakmadan, önceden haber veririz.",
      },
      {
        fear: "Yeni parkem, kapılarım, tezgahım lekelenir mi?",
        answer: "Zemin koruma kartonu ya da örtüsüyle kaplanır, birleşim yerleri bantlanır. Kapı, pencere doğraması, tezgah ve dolaplar maskeleme bandı ve naylonla kapatılır.",
      },
      {
        fear: "Boyadan sonra evi ayrıca temizletmem gerekir mi?",
        answer: "Boya kaynaklı her iz bizim sorumluluğumuzda: bantları söker, damlaları temizler, zemini süpürerek teslim ederiz. Taşınma öncesi genel ev temizliği ise bu işin kapsamında değildir.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve tarihli, yazılı sabit teklif",
      "Zeminlerin koruma kartonu veya örtüsüyle kaplanması",
      "Kapı, doğrama, dolap ve tezgahların bant ve naylonla korunması",
      "Dübel deliği, çivi izi ve kılcal çatlakların macunlanması",
      "Zımpara ve gereken yüzeylere astar uygulaması",
      "Duvar ve tavanlara 2 kat boya",
      "Boya izlerinin temizlenmesi ve zeminin süpürülmesi",
      "Teslim kontrolü ve anahtar teslimi",
    ],
    extras: [
      "Kapı, kasa ve süpürgelik boyama",
      "Mutfak dolabı kapaklarının boyanması",
      "Kalorifer peteği ve boru boyama",
      "Balkon duvarı ve tavanı boyama",
      "Küf ve rutubet lekesine özel astar",
    ],
    steps: [
      {
        title: "Keşif ve tarih planı",
        text: "Daireyi gezip metrajı ve duvarların durumunu not alıyoruz. Taşınma ya da kiracı giriş tarihinize göre başlangıç ve teslim günü yazılı teklife eklenir.",
      },
      {
        title: "Anahtar ve koruma",
        text: "Anahtarı aldığımız gün zeminler kaplanır, doğrama ve dolaplar bantlanır. Priz ve anahtar kapakları sökülür.",
      },
      {
        title: "Tamir ve hazırlık",
        text: "Eski kullanımdan kalan dübel delikleri, çivi izleri ve çatlaklar macunlanıp zımparalanır. Lekeli yüzeylere leke kapatıcı astar atılır.",
      },
      {
        title: "Tavan ve duvarlara 2 kat",
        text: "Boş dairede bütün odalar aynı anda ele alınabilir. Önce tavanlar, ardından duvarlar iki kat boyanır.",
      },
      {
        title: "Temizlik ve anahtar teslim",
        text: "Bantlar sökülür, kapaklar takılır, zemin süpürülür. Daireyi birlikte kontrol ettikten sonra anahtarı size geri veriyoruz.",
      },
    ],
    details: [
      {
        title: "Kiraya vermeden önce doğru boya",
        text: "Kiralık dairelerde silinebilir ve rötuşu kolay bir iç cephe boyası uzun vadede daha ekonomiktir. Beyaz ve kırık beyaz tonlar hem geniş bir kiracı kitlesine hitap eder hem de bir sonraki boyamada kolayca kapanır. Sonraki dönemde rötuş gerektiğinde aynı rengi bulabilmeniz için kullanılan ürünü ve renk kodunu teslimde yazılı olarak veriyoruz.",
      },
      {
        title: "Boş daire neden daha hızlı biter",
        text: "Eşya toplama, örtme ve oda oda bekleme olmadığı için ekip bütün daireye aynı anda yayılabilir. Bir oda kururken diğerinde çalışılır, katlar arasındaki kuruma süresi boşa gitmez. Bu yüzden boş daire, aynı büyüklükteki eşyalı daireye göre genellikle daha kısa sürede teslim edilir.",
      },
      {
        title: "Yeni dairede ilk boya",
        text: "Yeni teslim edilen dairelerde duvarlar çoğu zaman yalnızca astarla ya da tek kat boyayla bırakılır. Bu durumda yüzeydeki pürüzleri zımparalayıp gerekirse yeniden astar atıyor, ardından iki kat boya uyguluyoruz. Sıva ve alçı tam kurumadan boyamaya başlamayı önermiyoruz; içeride kalan nem boyanın kabarmasına yol açar. Bunu keşifte duvarın durumuna bakarak söylüyoruz.",
      },
    ],
    duration: "Boş bir 2+1 daire, duvarların durumuna göre genellikle 1–2 iş gününde anahtar teslim boyanır.",
    faqs: [
      {
        q: "Ben orada olmadan iş yapılabilir mi?",
        a: "Evet, boş dairelerde anahtarı bırakmanız yeterli. Keşifte kapsamı ve renkleri netleştirdikten sonra işi siz yokken yapıyor, gün sonunda durumu bildiriyoruz. Teslim kontrolünü sizinle birlikte yerinde yapıyoruz.",
      },
      {
        q: "Kiraya vermeden önce hangi rengi önerirsiniz?",
        a: "Kiralık dairelerde beyaz, kırık beyaz ya da açık gri tonlar en güvenli seçimdir. Ferah gösterir, ilan fotoğraflarında iyi durur ve bir sonraki boyamada kolayca kapanır. Rengi Filli Boya kartelasından birlikte seçebiliriz.",
      },
      {
        q: "Eski kiracıdan kalan delik ve lekeler ne olacak?",
        a: "Dübel delikleri, çivi izleri, bant ve yapışkan kalıntıları keşifte not edilir. Bunlar macunlanır, zımparalanır, gerekirse leke kapatıcı astar atılır. Hepsi teklife baştan dahil edilir.",
      },
      {
        q: "Boyadan sonra dairede koku kalır mı?",
        a: "Su bazlı iç cephe boyalarının kokusu düşüktür ve havalandırmayla kısa sürede dağılır. Taşınma tarihiniz yakınsa son kat ile taşınma arasında en az bir gün bırakmanızı öneriyoruz.",
      },
      {
        q: "Faturalı çalışıyor musunuz?",
        a: "Evet. Mülk sahibi ya da şirket adına fatura kesebiliyoruz. Kiraya verme veya satış öncesi yapılan bakım işlerinde bu belge çoğu zaman işinize yarar.",
      },
      {
        q: "Boya ile taşınma aynı güne denk gelirse?",
        a: "Önermiyoruz. Eşyalar gelmeden işin bitmesi hem daha hızlı hem daha temiz olur. Taşınma tarihinizi keşifte söylerseniz teslimi en az bir gün önceye planlıyoruz.",
      },
    ],
    b2b: false,
  },

  // 3. TEK ODA VE VURGU DUVARI
  {
    slug: "tek-oda-ve-vurgu-duvari",
    category: "ev-boyama",
    name: "Tek Oda ve Vurgu Duvarı Boyama",
    shortName: "Tek oda, vurgu duvarı",
    menuDescription: "Tek oda ya da tek duvar için keskin hatlı, temiz iş",
    metaTitle: "Tek Oda ve Vurgu Duvarı Boyama İstanbul | Boya Ustanız",
    metaDescription: "İstanbul'da tek oda ve vurgu duvarı boyama: koyu renklerde 2–3 kat, bant tekniğiyle keskin köşe, eşyalar örtülür. Küçük işe de ücretsiz keşif, sabit teklif.",
    h1: "Tek Oda ve Vurgu Duvarı Boyama",
    lead: "Küçük iş diye özensiz yapılmaz. Eşyalar örtülür, kenarlar bantlanır, koyu renk keskin hatlarla uygulanır; oda çoğu zaman aynı gün kullanılabilir halde teslim edilir.",
    protection: ["Eşyalar örtülür, zemin kaplanır", "Keskin köşe için bant tekniği", "Oda aynı gün kullanılabilir"],
    promise: {
      title: "Küçük iş, aynı garanti",
      text: "Tek bir duvar da olsa yazılı teklif veriyor, işi yazılı işçilik garantisiyle teslim ediyoruz. Keşifte konuşulan fiyat, siz yeni bir duvar ya da iş eklemedikçe değişmez. Köşede taşma, dalgalı hat ya da alacalı renk olursa gelip düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Tek duvar için gelseler de baştan savma yaparlar mı?",
        answer: "Küçük işlerde de aynı adımları uyguluyoruz. Tek duvar için de örtü serilir, bant çekilir, yüzey hazırlanır ve iş temiz teslim edilir.",
      },
      {
        fear: "Koyu renk tavana ya da yan duvara taşar mı?",
        answer: "Köşelere ve tavan birleşimine maskeleme bandı çekip bandın kenarını önce mevcut renkle mühürlüyoruz. Böylece koyu renk bandın altına sızmaz, hat keskin çıkar.",
      },
      {
        fear: "Seçtiğim renk duvarda karteladaki gibi durmazsa?",
        answer: "Küçük bir renk kartı ile koca bir duvar farklı görünür. Kararsızsanız duvarda küçük bir deneme alanı boyuyor, rengi gün ışığında gördükten sonra devam ediyoruz.",
      },
      {
        fear: "Koyu renk alacalı, lekeli görünür mü?",
        answer: "Koyu tonlarda gerekirse renge yakın tonlu astar ve 2–3 kat boya uyguluyoruz. Katlar arasında yeterli kuruma süresi bırakıldığında renk düzgün ve tek tip çıkar.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve yazılı sabit teklif",
      "Eşyaların duvardan çekilip örtülmesi, zeminin kaplanması",
      "Köşe, tavan ve süpürgelik hatlarına maskeleme bandı",
      "Priz ve anahtar kapaklarının sökülüp geri takılması",
      "Çatlak ve deliklerin macunlanması, zımpara ve astar",
      "Açık renklerde 2, koyu renklerde 2–3 kat boya",
      "İş sonu temizlik ve eşyaların yerine konması",
    ],
    extras: [
      "Tavan boyama",
      "Yarım duvar ya da geometrik desen uygulaması",
      "Kapı ve süpürgeliği uyumlu ya da kontrast renge boyama",
      "Çocuk odası için silinebilir boya",
      "Aynı gün ikinci bir oda",
    ],
    steps: [
      {
        title: "Renk ve yüzey keşfi",
        text: "Duvarın durumunu, odanın ışığını ve seçtiğiniz rengi birlikte değerlendiriyoruz. Kaç kat gerekeceği ve fiyat yazılı teklifte netleşir.",
      },
      {
        title: "Örtme ve bant",
        text: "Duvar önündeki eşyalar çekilip örtülür, zemin kaplanır. Tavan birleşimi, köşeler ve süpürgelik üstü maskeleme bandıyla kapatılır.",
      },
      {
        title: "Yüzey hazırlığı",
        text: "Delik ve çatlaklar macunlanır, zımparalanır, tozu alınır. Koyu renk uygulanacaksa gerektiğinde renge uygun astar atılır.",
      },
      {
        title: "Boya ve keskin hat",
        text: "Bant kenarı önce mühürlenir, ardından boya katları atılır. Bant, son kat tam sertleşmeden açılı çekilerek sökülür; hat temiz ve düz çıkar.",
      },
      {
        title: "Toparlama ve teslim",
        text: "Örtüler toplanır, eşyalar yerine konur, zemin süpürülür. Hattı ve rengi gün ışığında birlikte kontrol ediyoruz.",
      },
    ],
    details: [
      {
        title: "Koyu renklerde kat sayısı",
        text: "Lacivert, antrasit ya da koyu yeşil gibi tonlar tek katta düzgün örtmez. Açık zemin üzerine koyu renk geçerken genellikle 2–3 kat gerekir; çok koyu tonlarda renge yakın tonlu astar işi kısaltır. Katlar arasında üreticinin önerdiği kuruma süresi beklenir, yoksa rulo izi ve parlaklık farkı oluşur. Kaç kat gerektiği keşifte belirlenir ve fiyata baştan yazılır.",
      },
      {
        title: "Keskin köşe için bant tekniği",
        text: "Vurgu duvarının yan duvara ve tavana birleştiği hatlar, işin en çok göze çarpan yeridir. Bu hatlara maskeleme bandı çekip kenarını önce mevcut renkle ince bir katla mühürlüyoruz; böylece koyu renk bandın altına sızmaz. Bant, boya henüz tam sertleşmeden açılı çekilerek sökülür. Gerekirse hat ince fırçayla rötuşlanır.",
      },
      {
        title: "Mat mı, ipek mat mı?",
        text: "Mat boyalar duvardaki küçük kusurları gizler ve koyu renklerde daha derin bir görüntü verir. İpek mat ya da saten yüzeyler silmeye daha dayanıklıdır, koridor ve çocuk odası için uygundur. Yandan ışık alan duvarlarda parlaklık arttıkça yüzey kusurları daha çok görünür. Bu yüzden keşifte odanın ışığına bakarak öneri yapıyoruz.",
      },
    ],
    duration: "Tek bir vurgu duvarı genellikle yarım günde, standart bir oda ise çoğunlukla 1 iş gününde boyanıp teslim edilir.",
    faqs: [
      {
        q: "Sadece tek bir duvar için de geliyor musunuz?",
        a: "Evet. Keşif ve teklif tek duvar için de ücretsizdir. Koruma, hazırlık ve temizlik adımları büyük bir işte nasılsa burada da öyle uygulanır.",
      },
      {
        q: "Vurgu için hangi duvarı seçmeliyim?",
        a: "Genellikle odaya girerken ilk göze çarpan duvar ya da yatak başı, TV ünitesi arkası gibi odak noktası olan duvar seçilir. Pencereli ve çok kapılı duvarlar vurgu için daha az etkilidir. Keşifte odaya bakıp önerimizi söylüyoruz.",
      },
      {
        q: "Koyu renk odayı küçük gösterir mi?",
        a: "Tek duvarda kullanılan koyu renk, odayı küçültmekten çok derinlik hissi verir. Odanın tamamını koyuya boyamak ise küçük ve az ışık alan odalarda daralma hissi yaratabilir. Işık durumuna göre ton önerisi yapıyoruz.",
      },
      {
        q: "Sonradan açık renge dönmek zor olur mu?",
        a: "Zor değil ama ek bir adım ister. Koyu rengin üzerine önce örtücü astar, ardından iki kat açık renk uygulanır. Böyle bir iş için teklif verirken bu adımı baştan yazıyoruz.",
      },
      {
        q: "Odayı aynı gün kullanabilir miyim?",
        a: "Çoğu durumda evet. Su bazlı boyalar birkaç saat içinde dokunulabilir hale gelir. Mobilyaları duvara dayamadan önce bir gece beklemenizi öneriyoruz.",
      },
      {
        q: "Kendi aldığım boyayı kullanabilir misiniz?",
        a: "Kaliteli bir ürünse evet; bu durumda teklif işçilik ve sarf malzemesi üzerinden hazırlanır. Ürünü keşifte görmemiz iyi olur. Örtücülüğü düşük bir boya daha fazla kat gerektirebilir, bunu baştan konuşuruz.",
      },
    ],
    b2b: false,
  },

  // 4. KAPI, KASA, SÜPÜRGELİK
  {
    slug: "kapi-kasa-supurgelik-boyama",
    category: "ev-boyama",
    name: "Kapı, Kasa ve Süpürgelik Boyama",
    shortName: "Kapı ve süpürgelik",
    menuDescription: "Sararmış kapı ve süpürgelikleri yeni gibi boyuyoruz",
    metaTitle: "Kapı, Kasa ve Süpürgelik Boyama İstanbul | Boya Ustanız",
    metaDescription: "İstanbul'da kapı, kasa ve süpürgelik boyama: zımpara, macun, su bazlı lake boya. Menteşe ve kilitler maskelenir, zemin korunur. Ücretsiz keşif, sabit teklif.",
    h1: "Kapı, Kasa ve Süpürgelik Boyama",
    lead: "Sararmış, çizilmiş kapı ve süpürgelikleri yeni gibi boyuyoruz. Menteşe, kilit ve zemin maskelenir; zımpara tozu toplanır, iş temiz teslim edilir.",
    protection: ["Menteşe ve kilitler maskelenir", "Zemin ve duvar kenarı bantlanır", "Zımpara tozu her gün toplanır"],
    promise: {
      title: "Soyulmayan boya, sabit fiyat",
      text: "Kapı boyasındaki sorunlar genellikle hazırlıktan çıkar; bu yüzden zımpara ve astarı atlamıyoruz. Kapı, kasa ve süpürgelik miktarı teklifte tek tek yazılır, siz yeni parça eklemedikçe fiyat değişmez. Uygulamadan kaynaklı soyulma ya da kabarma olursa yazılı işçilik garantisiyle düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Kapı kolu, menteşe, kilit boyaya bulanır mı?",
        answer: "Kollar sökülür, menteşe ve kilit karşılığı maskeleme bandıyla kapatılır. İş bitince kollar yerine takılır, kapının rahat açılıp kapandığı kontrol edilir.",
      },
      {
        fear: "Zımpara tozu bütün eve yayılır mı?",
        answer: "Çalışılan alanı örtüyor, ince zımparayla kontrollü çalışıyoruz. Toz her gün sonunda süpürülüp silinir.",
      },
      {
        fear: "Boyalı kapı kasaya yapışıp zor kapanır mı?",
        answer: "Kapı ile kasanın temas ettiği yüzeylere ince kat uyguluyor, kuruma süresince kapıları aralık bırakıyoruz. Doğru kuruma süresi verildiğinde yapışma olmaz.",
      },
      {
        fear: "Süpürgelik boyanırken parkem kirlenir mi?",
        answer: "Süpürgelik ile zemin birleşimine maskeleme bandı çekilir, önüne koruma örtüsü serilir. Parkeye değen bir damla olursa kurumadan temizlenir.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve parça parça yazılı sabit teklif",
      "Kapı kollarının sökülüp geri takılması",
      "Menteşe, kilit karşılığı ve camların maskelenmesi",
      "Zemin ve duvar birleşimlerine bant, zemine koruma örtüsü",
      "Zımpara, çizik ve göçüklerin macunla doldurulması",
      "Yüzeye uygun astar ve 2 kat su bazlı ahşap veya lake boya",
      "Günlük toz temizliği ve iş sonu temizlik",
      "Kapıların açılıp kapanma kontrolüyle teslim",
    ],
    extras: [
      "Pencere iç pervazlarının boyanması",
      "Ahşap pencere doğrama boyama",
      "Gömme dolap kapaklarının boyanması",
      "Kalorifer peteği boyama",
      "Aynı anda oda duvarlarının boyanması",
    ],
    steps: [
      {
        title: "Keşif ve parça sayımı",
        text: "Kapı, kasa ve süpürgelikleri, mevcut boyanın türünü ve hasarlı yerleri not alıyoruz. Teklif parça parça ve yazılı verilir.",
      },
      {
        title: "Sökme ve maskeleme",
        text: "Kollar sökülür, menteşe ve kilitler bantlanır. Zemin ve duvar kenarları maskelenir, çalışma alanı örtülür.",
      },
      {
        title: "Zımpara ve macun",
        text: "Eski boya matlaşana kadar zımparalanır, çizik ve göçükler macunla doldurulur. Toz alınır, yüzey el yağı ve kirden arındırılır.",
      },
      {
        title: "Astar ve 2 kat boya",
        text: "Yüzeye uygun astar atılır, ardından su bazlı ahşap ya da lake boya iki kat uygulanır. Düz yüzeyler köpük ruloyla, profilli kısımlar fırçayla çalışılır.",
      },
      {
        title: "Montaj ve teslim",
        text: "Kollar takılır, bantlar sökülür, toz ve boya izi temizlenir. Her kapıyı açıp kapatarak sizinle birlikte kontrol ediyoruz.",
      },
    ],
    details: [
      {
        title: "Eski boya yağlı mı, su bazlı mı?",
        text: "Eski evlerde kapılar çoğunlukla sentetik, yani yağlı boyayla boyanmıştır. Yağlı yüzeyin üstüne doğrudan su bazlı boya atılırsa tutmaz ve soyulur. Bu yüzden keşifte boyanın türünü kontrol ediyor, gerekiyorsa zımparadan sonra yapışma astarı uyguluyoruz. Bu adım teklifte baştan yazılıdır.",
      },
      {
        title: "Neden su bazlı lake?",
        text: "Su bazlı ahşap ve lake boyalar sentetik boyalara göre çok daha az kokar, daha hızlı kurur ve zamanla sararmaz. Eşyalı evde uygulandığında koku sorunu yaşatmaz, kapılar kısa sürede dikkatli kullanıma açılır. Sentetik boya isteyen müşterilerimize de uygulama yapıyoruz; ancak kokusu ve uzun kuruma süresi nedeniyle içinde yaşanan evlerde önermiyoruz.",
      },
      {
        title: "Kapı yerinde mi boyanır, sökülerek mi?",
        text: "Kasa ve süpürgelik zaten yerinde boyanır. Kapı kanatlarını çoğu zaman menteşeden alıp sehpaya yatırarak boyuyoruz; yatay yüzeyde boya akmaz, daha düzgün yayılır. Menteşeden alınamayan ya da çok ağır kapılarda yerinde, yukarıdan aşağıya kontrollü çalışıyoruz. Hangi yöntemin uygun olduğu keşifte belirlenir.",
      },
    ],
    duration: "Bir dairedeki 5–6 kapı, kasaları ve süpürgelikleriyle birlikte, kuruma süreleri dahil genellikle 2–3 iş gününde teslim edilir.",
    faqs: [
      {
        q: "Amerikan kapıyı boyamak mümkün mü?",
        a: "Evet. Amerikan panel kapıların yüzeyi pres ahşap ve fabrika boyalıdır. Zımparayla matlaştırılıp astar atıldıktan sonra su bazlı lake boyayla iki kat boyanabilir. Doğru hazırlıkla yeni kapı almaktan çok daha ekonomik bir yenileme olur.",
      },
      {
        q: "Laminat ya da PVC kaplı kapılar boyanır mı?",
        a: "Boyanabilir, ancak mutlaka bu yüzeylere özel yapışma astarı gerekir. Astar atlanırsa boya tırnakla kazınabilir hale gelir. Kaplama kabarmış ya da soyuluyorsa önce o kısmın onarılması gerekir; bunu keşifte açıkça söylüyoruz.",
      },
      {
        q: "Boyanan kapıları ne zaman kullanabiliriz?",
        a: "Su bazlı lake boyalar birkaç saatte dokunulabilir hale gelir, ancak tam sertleşmesi birkaç gün sürer. İlk günlerde kapıyı sert çarpmamanızı ve yüzeye bir şey dayamamanızı öneriyoruz.",
      },
      {
        q: "Beyaz kapılar yeniden sararır mı?",
        a: "Sararmanın ana sebebi sentetik boyalardır. Su bazlı akrilik lake boyalar zamanla sararmaz. Bu yüzden beyaz kapılarda özellikle bu ürünleri tercih ediyoruz.",
      },
      {
        q: "Sadece süpürgelikleri boyatabilir miyim?",
        a: "Evet. Süpürgelikler tek başına da boyanır; zemin birleşimi ve duvar kenarı bantlanır, parke korunur. Süpürgelik işlerinde metreye göre yazılı teklif veriyoruz.",
      },
      {
        q: "Kapıların rengini değiştirebilir miyim?",
        a: "Değiştirebilirsiniz. Beyazdan antrasite ya da ahşap görünümden düz renge geçiş yapılabilir. Koyudan açığa geçişte ek bir astar katı gerekebilir; bu keşifte belirlenip teklife yazılır.",
      },
    ],
    b2b: false,
  },

  // 5. MUTFAK DOLABI
  {
    slug: "mutfak-dolabi-boyama",
    category: "ev-boyama",
    name: "Mutfak Dolabı Boyama",
    shortName: "Mutfak dolabı",
    menuDescription: "Dolabı değiştirmeden lake boyayla yenileyin",
    metaTitle: "Mutfak Dolabı Boyama İstanbul | Lake Boya | Boya Ustanız",
    metaDescription: "İstanbul'da mutfak dolabı boyama: yağ temizliği, zımpara, laminata yapışma astarı ve lake boya. Tezgah ve cihazlar örtülür. Ücretsiz keşif, sabit teklif.",
    h1: "Mutfak Dolabı Boyama",
    lead: "Dolapları değiştirmeden, tezgaha dokunmadan yeniliyoruz. Tezgah, cihazlar ve zemin örtülür; kapaklar örtülü bir alanda boyanır, mutfak temiz teslim edilir.",
    protection: ["Tezgah ve cihazlar örtülür", "Duvar birleşimleri bantlanır", "Temiz teslim, toplanmış mutfak"],
    promise: {
      title: "Soyulmayan yüzey, sabit fiyat",
      text: "Mutfak dolabında sonucu yağ temizliği ve astar belirler; bu adımları kısaltmıyoruz. Kapak, gövde ve çekmece sayısı teklifte tek tek yazılır, siz yeni parça eklemedikçe fiyat değişmez. Uygulamadan kaynaklı soyulma, kabarma ya da akıntı olursa yazılı işçilik garantisi kapsamında düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Boyanmış dolap birkaç ayda soyulmaz mı?",
        answer: "Soyulmanın sebebi genellikle yağlı yüzeye ya da astarsız laminata boya atılmasıdır. Önce yağ çözücüyle temizliyor, zımparalıyor, yüzeye uygun yapışma astarı atıyoruz.",
      },
      {
        fear: "Mutfağı kaç gün kullanamayacağım?",
        answer: "Gövdeler yerinde boyanır, kapaklar kururken mutfak sınırlı da olsa kullanılabilir. Ocak ve evye tarafını en kısa sürede kullanıma açacak şekilde plan yapıyoruz.",
      },
      {
        fear: "Tezgahım, ocağım, buzdolabım boyaya bulanır mı?",
        answer: "Tezgah, ankastre cihazlar ve buzdolabı naylon örtü ve maskeleme bandıyla tamamen kapatılır. Zemin koruma örtüsüyle kaplanır.",
      },
      {
        fear: "Ev günlerce boya ve tiner kokar mı?",
        answer: "Su bazlı poliüretan ya da lake boya kullandığımızda koku düşüktür. Solvent bazlı ürün gereken durumlarda bunu önceden söyler, havalandırma planını sizinle yaparız.",
      },
    ],
    includes: [
      "Ücretsiz keşif, kapak ve gövde sayısına göre yazılı teklif",
      "Kapakların sökülüp numaralanması, kulp ve menteşelerin ayrılması",
      "Tezgah, cihaz, evye ve zeminin örtülmesi",
      "Yağ çözücüyle derin temizlik ve zımpara",
      "Çizik ve vurukların macunla doldurulması",
      "Laminat ve membrana uygun yapışma astarı",
      "2 kat su bazlı poliüretan veya lake boya",
      "Kapakların takılıp ayarlanması, temizlik ve teslim kontrolü",
    ],
    extras: [
      "Kulpların yenileriyle değiştirilmesi",
      "Dolap içi ve raf boyama",
      "Mutfak duvarı ve tavanı boyama",
      "Tekmelik ve süpürgelik boyama",
    ],
    steps: [
      {
        title: "Keşif ve malzeme tespiti",
        text: "Dolabın malzemesini (masif, MDF, laminat ya da membran) ve kaplamanın sağlamlığını kontrol ediyoruz. Teklifi kapak ve gövde sayısına göre yazılı veriyoruz.",
      },
      {
        title: "Sökme ve koruma",
        text: "Kapaklar ve çekmece önleri sökülüp numaralanır, kulp ve menteşeler ayrılır. Tezgah, cihazlar ve zemin örtülür, duvar birleşimleri bantlanır.",
      },
      {
        title: "Yağ temizliği ve zımpara",
        text: "Bütün yüzeyler yağ çözücüyle temizlenir, durulanır ve kurutulur. Ardından ince zımparayla matlaştırılır, tozu alınır.",
      },
      {
        title: "Astar ve lake boya",
        text: "Malzemeye uygun yapışma astarı atılır. Ardından su bazlı poliüretan ya da lake boya, köpük rulo veya sprey tabancayla iki kat uygulanır.",
      },
      {
        title: "Montaj ve teslim",
        text: "Kuruyan kapaklar yerine takılır, menteşe ayarı yapılır. Örtüler toplanır, mutfak temizlenip sizinle birlikte kontrol edilir.",
      },
    ],
    details: [
      {
        title: "Malzemeye göre astar seçimi",
        text: "Masif ahşap ve boyalı MDF, zımparadan sonra boyayı iyi tutar. Laminat ve membran kaplı kapaklar ise kaygan ve gözeneksiz olduğu için mutlaka özel yapışma astarı ister. Membran kapakların kenarında kabarma varsa boyamadan önce kaplamanın yeniden yapıştırılması gerekir. Keşifte bu ayrımı yapıp önerimizi yazılı olarak sunuyoruz.",
      },
      {
        title: "Sprey mi, rulo mu?",
        text: "Sprey tabanca fırça ve rulo izi bırakmaz, fabrika çıkışına yakın bir yüzey verir; ancak toz ve boya buğusu için kapalı, iyice örtülmüş bir alan gerekir. Köpük rulo ise yerinde boyanan gövdelerde temiz ve kontrollü bir sonuç sağlar. Pek çok mutfakta kapaklar sprey, gövdeler rulo ile çalışılır. Yöntemi keşifte mutfağın düzenine ve beklentinize göre belirliyoruz.",
      },
      {
        title: "Kuruma ve ilk hafta",
        text: "Su bazlı lake boyalar birkaç saatte dokunulabilir hale gelir, ancak tam sertliğe ulaşması birkaç gün sürer. Kapakları yerine takmadan önce katlar arasında yeterli süre bekliyoruz. Teslimden sonraki ilk hafta yüzeyleri aşındırıcı süngerle silmemenizi ve ıslak bezi kapak üzerinde bırakmamanızı öneriyoruz. Sonrasında nemli bezle rahatça temizlenebilir.",
      },
    ],
    duration: "Standart bir mutfak dolabı, kuruma süreleri dahil genellikle 3–4 iş gününde boyanıp takılmış halde teslim edilir.",
    faqs: [
      {
        q: "Hangi mutfak dolapları boyanabilir?",
        a: "Masif ahşap, MDF lake, laminat ve membran kaplı dolapların çoğu boyanabilir. Kaplaması kabarmış, şişmiş ya da gövdesi su almış parçalarda boya kalıcı bir çözüm değildir. Keşifte hangi parçaların boyanabileceğini açıkça söylüyoruz.",
      },
      {
        q: "Boyatmak mı, dolabı değiştirmek mi?",
        a: "Gövde sağlam, menteşeler çalışıyor ve yalnızca renk ya da yüzey yıpranmışsa boyama çok daha ekonomik ve hızlıdır. Tezgah ve tesisat yerinde kalır, söküm ve montaj masrafı olmaz. Gövde şişmiş ya da çürümüşse değiştirmeyi önerebiliriz.",
      },
      {
        q: "Parlak mı, mat mı yaptırmalıyım?",
        a: "Yüksek parlak lake şık durur ama parmak izini ve küçük kusurları daha çok gösterir. Mat ve ipek mat yüzeyler günlük kullanımda daha az iz gösterir, bakımı daha kolaydır. Keşifte mutfağınızın ışığına ve kullanımına göre önerimizi söylüyoruz.",
      },
      {
        q: "Kulpları değiştirirsem eski delikler ne olacak?",
        a: "Yeni kulpların delik aralığı farklıysa eski delikler boyadan önce macunla kapatılıp zımparalanır. Kulpları siz seçebilirsiniz; montaj boyadan sonra yapılır.",
      },
      {
        q: "Dolabın içi de boyanıyor mu?",
        a: "Standart teklifte kapakların iki yüzü ve gövdenin görünen yüzeyleri boyanır. Dolap içi ve raflar isteğe bağlıdır; isterseniz teklife baştan eklenir.",
      },
      {
        q: "Dolapların içini boşaltmam gerekir mi?",
        a: "Kapaklar söküleceği için dolapların içi açıkta kalır. Gövde içini boyamıyorsak tamamen boşaltmanız gerekmez; açık rafları naylonla kapatıyoruz. Tezgah üstünü ise işe başlamadan boşaltmanızı rica ediyoruz.",
      },
    ],
    b2b: false,
  },

  // 6. DIŞ CEPHE
  {
    slug: "dis-cephe-boyama",
    category: "bina-boyama",
    name: "Dış Cephe Boyama",
    shortName: "Dış cephe",
    menuDescription: "İskele, çatlak tamiri, silikonlu cephe boyası",
    metaTitle: "Dış Cephe Boyama İstanbul | Faturalı Hizmet | Boya Ustanız",
    metaDescription: "İstanbul'da dış cephe boyama: iskele veya iple erişim, çatlak tamiri, silikonlu cephe boyası. Yönetime yazılı teklif, faturalı hizmet, yazılı garanti.",
    h1: "İstanbul'da Dış Cephe Boyama",
    lead: "Binanızın cephesini çatlak tamirinden son kata kadar planlı boyuyoruz. Pencere ve balkonlar örtülür; yönetime yazılı teklif ve faturalı hizmet sunuyoruz.",
    protection: ["Pencere ve balkonlar örtülür", "Kaldırım ve otopark korunur", "Güvenlik şeritli çalışma alanı"],
    promise: {
      title: "Yönetime sabit teklif, yazılı garanti",
      text: "Keşiften sonra cephe metrajını, tamir kalemlerini ve boya ürününü içeren yazılı teklifi yönetime iletiyoruz. Toplantıda onaylanan rakam, yönetim yeni bir iş eklemedikçe iş bitiminde değişmez. İş faturalı yapılır ve yazılı işçilik garantisiyle teslim edilir.",
    },
    fears: [
      {
        fear: "Sakinlerin camı, balkonu, arabası boya olursa?",
        answer: "Pencere ve balkonlar naylon örtüyle kapatılır, cephe dibi ve otopark tarafı şeritle ayrılır. Araçların çalışma süresince çekilmesi için sakinlere önceden duyuru hazırlıyoruz.",
      },
      {
        fear: "İskele güvenli mi, bir kaza olursa ne olacak?",
        answer: "Ustalarımız emniyet kemeri ve iş güvenliği ekipmanıyla çalışır. İskelenin kurulumu, sabitlenmesi ve alt alanın işaretlenmesi teklifte ayrıca yazılıdır.",
      },
      {
        fear: "Toplantıda bir rakam, iş bitince başka mı çıkacak?",
        answer: "Teklifteki rakam, yönetim yeni bir iş eklemedikçe değişmez. Keşifte görülemeyen bir hasar çıkarsa fotoğrafla gösterir, yazılı onay olmadan ek iş yapmayız.",
      },
      {
        fear: "Yağmur yağarsa iş yarım mı kalacak?",
        answer: "Dış cephe boyası yağmurda ve çok soğuk havada uygulanmaz; takvimi buna göre kuruyoruz. Hava bozarsa ara verir, açık kalan yüzeyi korumaya alır, sakinleri bilgilendiririz.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve yönetime sunulacak yazılı teklif",
      "İskele ya da iple erişim planı ve iş güvenliği önlemleri",
      "Pencere, balkon ve kaldırımların örtülmesi",
      "Kabaran boya ve gevşek sıvanın kazınması, yüzey temizliği",
      "Çatlakların açılıp elastik dolguyla tamiri",
      "Dış cephe astarı ve 2 kat silikonlu ya da akrilik boya",
      "Günlük toparlama ve iş sonu çevre temizliği",
      "Faturalı hizmet ve yazılı işçilik garantisi",
    ],
    extras: [
      "Balkon tavanı ve korkuluk boyama",
      "Saçak ve çatı altı ahşap boyama",
      "Bina girişi ve bahçe duvarı boyama",
      "Demir aksama antipas ve metal boya",
      "Su itici şeffaf koruma uygulaması",
    ],
    steps: [
      {
        title: "Keşif ve yönetime teklif",
        text: "Cepheyi çatlak, kabarma ve nem izleri açısından inceliyoruz. Metraj, tamir kalemleri ve ürün bilgisini içeren yazılı teklifi karar toplantısından önce yönetime iletiyoruz.",
      },
      {
        title: "Duyuru ve iskele kurulumu",
        text: "Sakinlere tarih, çalışma saatleri ve araç düzeni için duyuru hazırlıyoruz. İskele kurulur ya da iple erişim hazırlanır, çalışma alanı şeritle ayrılır.",
      },
      {
        title: "Temizlik, kazıma, tamir",
        text: "Kabaran boya ve gevşek sıva kazınır, yüzey temizlenip kurutulur. Çatlaklar açılıp elastik dolguyla kapatılır, tamir yerleri sıvayla düzeltilir.",
      },
      {
        title: "Astar ve 2 kat boya",
        text: "Yüzeye uygun dış cephe astarı atılır. Ardından silikonlu ya da akrilik dış cephe boyası, uygun hava koşullarında iki kat uygulanır.",
      },
      {
        title: "Söküm, temizlik, teslim",
        text: "Örtüler kaldırılır, iskele sökülür, kaldırım ve bahçe temizlenir. Cepheyi yönetimle birlikte gezip teslim tutanağıyla işi kapatıyoruz.",
      },
    ],
    details: [
      {
        title: "Silikonlu mu, akrilik mi?",
        text: "Akrilik dış cephe boyaları ekonomiktir ve renk seçeneği geniştir. Silikon katkılı boyalar ise suyu iter ama nefes alır; daha az kir tutar ve İstanbul'un nemli, tuzlu havasına daha dayanıklıdır. Deniz kenarındaki ve sık yağmur alan cephelerde silikonlu ürün öneriyoruz. Teklifte ürünün adı açıkça yazılır, kalite farkı sonradan tartışma konusu olmaz.",
      },
      {
        title: "Mantolamalı cephelerde boya",
        text: "Mantolamalı binalarda yalıtım levhası üzerindeki ince sıvaya uygun, esnek ve nefes alan dış cephe boyaları kullanılır. Mantolamanın kabardığı ya da levhanın ayrıldığı yerlerde önce onarım gerekir; üzerine boya atmak sorunu gizler ama çözmez. Mantolama üzerinde sert kazıma ve yüksek basınçlı yıkama yapılmaz, yüzey kontrollü temizlenir. Bu ayrımı keşifte yönetimle konuşup teklife yazıyoruz.",
      },
      {
        title: "Hava şartları ve zamanlama",
        text: "Dış cephe boyası yağmur beklenen günlerde, yüzey ıslakken ve çok soğuk havada uygulanmaz; sert güneşte ise boya fazla hızlı kurur. İstanbul'da en uygun dönem genellikle ilkbahar sonu ile sonbahar ortası arasıdır. İş programını hava tahminine göre yapıyor, yağmur durumunda yarım kalan alanı korumaya alıyoruz. Yönetim kararını erken almak, iskele ve takvim planını kolaylaştırır.",
      },
    ],
    duration: "5–6 katlı bir apartmanın cephesi, hava şartlarına ve tamir ihtiyacına bağlı olarak genellikle 2–4 haftada tamamlanır.",
    faqs: [
      {
        q: "İskele mi kurulur, iple mi çalışılır?",
        a: "Geniş cephelerde ve yoğun tamir gereken binalarda iskele daha güvenli ve verimlidir. Dar sokaklarda, iskele kurulamayan arka cephelerde ya da kısmi işlerde iple erişim tercih edilebilir. Yöntemi keşifte cepheye ve sokağın durumuna göre öneriyoruz.",
      },
      {
        q: "Yönetim kararı için ne hazırlamamız gerekiyor?",
        a: "Dış cephe boyası ortak alan işidir ve genellikle yönetim planına göre kat malikleri kurulu ya da yönetim kararıyla yapılır. Toplantıda kullanmanız için metraj, ürün, iş programı ve fiyatı içeren yazılı teklifi önceden hazırlıyoruz. İsterseniz sakinlerin sorularını yanıtlamak için toplantıya katılabiliriz.",
      },
      {
        q: "Fatura kesiyor musunuz?",
        a: "Evet. Apartman ve site yönetimlerine faturalı hizmet veriyor, istenirse sözleşme yapıyoruz. Ödeme planı ve aşamaları teklifte yazılı olarak yer alır.",
      },
      {
        q: "Çatlaklar boyayla kapanır mı?",
        a: "Kılcal çatlaklar elastik dolgu ve esnek boyayla kapanır. Daha geniş ve hareketli çatlaklar açılıp dolgu ve fileyle tamir edilmeden boyanırsa kısa sürede geri gelir. Yapısal bir şüphe görürsek boyamadan önce bunu yönetime açıkça bildiririz.",
      },
      {
        q: "Sakinler çalışma sırasında evde kalabilir mi?",
        a: "Evet. Çalışılan cephedeki pencerelerin kapalı tutulması ve balkonların kullanılmaması gerekir; bunu gün gün duyuruyoruz. Çalışma saatleri sakinlerin dinlenme saatleri gözetilerek belirlenir.",
      },
      {
        q: "Keşifte görülemeyen hasar çıkarsa ne olur?",
        a: "Yüksek katlardaki bazı sorunlar ancak iskele kurulunca görülebilir. Böyle bir durumda fotoğrafla yönetime gösterir, ayrı ve yazılı fiyat veririz; onay olmadan ek iş yapmaz, faturaya eklemeyiz. Teklifteki işin fiyatı ise değişmez.",
      },
    ],
    b2b: false,
  },

  // 7. APARTMAN MERDİVEN VE ORTAK ALAN
  {
    slug: "apartman-merdiven-boyama",
    category: "bina-boyama",
    name: "Apartman Merdiven ve Ortak Alan Boyama",
    shortName: "Merdiven ve ortak alan",
    menuDescription: "Merdiven, giriş ve koridorlar için silinebilir boya",
    metaTitle: "Apartman Merdiven Boyama İstanbul | Faturalı | Boya Ustanız",
    metaDescription: "İstanbul'da apartman merdiven ve ortak alan boyama: silinebilir boya, korkuluğa antipas, sakinlere duyuru. Yönetime yazılı teklif, faturalı, iş garantili.",
    h1: "Apartman Merdiven ve Ortak Alan Boyama",
    lead: "Merdiven, giriş ve koridorları sakinlerin düzenini bozmadan boyuyoruz. Basamaklar ve kapılar örtülür, her akşam geçiş yolu temiz bırakılır; yönetime faturalı hizmet.",
    protection: ["Basamaklar koruma örtüsüyle", "Daire kapıları bantla korunur", "Her akşam temiz geçiş yolu"],
    promise: {
      title: "Kalem kalem teklif, garantili iş",
      text: "Kat sayısını, duvar ve tavan metrajını, korkuluk ve kapı işlerini yazılı teklifte ayrı ayrı gösteriyoruz; toplantıda neye onay verildiği bellidir. Yönetim yeni bir iş eklemedikçe fiyat değişmez. İş faturalı yapılır ve yazılı işçilik garantisiyle teslim edilir.",
    },
    fears: [
      {
        fear: "Sakinler şikayet eder, merdiven kullanılamaz mı?",
        answer: "Merdiveni hiçbir zaman kapatmıyoruz. Bir tarafı boyarken diğer taraf geçişe açık kalır, her akşam basamakları süpürüp yolu temiz bırakırız.",
      },
      {
        fear: "Daire kapıları, paspaslar, zil panelleri kirlenir mi?",
        answer: "Daire kapıları, kasalar, zil ve sayaç panoları maskeleme bandı ve naylonla kapatılır. Paspas ve ayakkabılıkların geçici olarak içeri alınmasını duyuruyla rica ediyoruz.",
      },
      {
        fear: "Bir yıl sonra duvarlar yine kirli görünür mü?",
        answer: "Merdiven duvarına yoğun trafiğe dayanıklı, silinebilir boya uyguluyoruz. El ve çanta sürtünen alt bölüm için iki tonlu (alt koyu, üst açık) uygulama da öneriyoruz.",
      },
      {
        fear: "Teklifi toplantıda sakinlere nasıl anlatacağım?",
        answer: "Yazılı teklifte kapsam, ürün, kat kat iş programı ve fiyat açıkça yer alır. Sakinlere asabileceğiniz kısa bilgilendirme metnini de biz hazırlıyoruz.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve yönetime sunulacak yazılı teklif",
      "Sakinler için tarih ve saatleri içeren duyuru metni",
      "Basamak, sahanlık ve giriş zemininin örtülmesi",
      "Daire kapıları, zil ve sayaç panolarının bantlanması",
      "Çatlak, sıva kabarması ve darbe izlerinin tamiri",
      "Duvar ve tavanlara astar ve 2 kat silinebilir boya",
      "Metal korkuluklara pas temizliği, antipas ve metal boya",
      "Günlük süpürme, iş sonu merdiven ve giriş temizliği",
    ],
    extras: [
      "Bina giriş kapısı ve posta kutusu boyama",
      "Bodrum, sığınak ve otopark duvarları",
      "Kat numarası ve yön işaretleri",
      "Çatı arası ve teras kapısı boyama",
      "Ahşap küpeşte vernik ya da boyası",
    ],
    steps: [
      {
        title: "Keşif ve yönetime teklif",
        text: "Merdiven boşluğunu, girişi ve koridorları kat kat gezip tamir ihtiyacını ve korkuluğun durumunu not alıyoruz. Yazılı teklif, toplantıda kullanılabilecek netlikte hazırlanır.",
      },
      {
        title: "Duyuru ve koruma",
        text: "Tarihleri ve çalışma saatlerini içeren duyuruyu yönetimle birlikte asıyoruz. Basamaklar örtülür, daire kapıları ve panolar bantlanır.",
      },
      {
        title: "Tamir ve astar",
        text: "Darbe izleri, çatlaklar ve sıva kabarmaları kazınıp alçı ya da macunla düzeltilir, zımparalanır. Tamir yerlerine ve lekeli yüzeylere astar uygulanır.",
      },
      {
        title: "Boya ve korkuluk",
        text: "Duvar ve tavanlar yukarıdan aşağıya iki kat boyanır. Metal korkuluklar pas temizliğinden sonra antipas ve metal boyayla kaplanır.",
      },
      {
        title: "Temizlik ve teslim",
        text: "Bantlar sökülür, basamaklar süpürülüp silinir. Yöneticiyle katları gezip teslim kontrolünü birlikte yapıyoruz.",
      },
    ],
    details: [
      {
        title: "Yoğun trafiğe uygun boya",
        text: "Merdiven duvarları evdeki herhangi bir duvardan çok daha fazla el, çanta ve bisiklet teması görür. Bu yüzden silinebilir, leke tutmayan ve sürtünmeye dayanıklı iç cephe boyaları kullanıyoruz. Alt bölümü daha koyu bir tonla boyayıp üstü açık bırakan iki tonlu uygulama, kirin daha az görünmesini sağlar. Tavanlarda mat tavan boyası tercih edilir.",
      },
      {
        title: "Korkuluk ve metal yüzeyler",
        text: "Metal korkulukta önce kabaran boya ve pas tel fırça ve zımparayla temizlenir. Ardından paslanmaya karşı antipas astar, üzerine metal boya uygulanır. Ahşap küpeşteler zımparalanıp vernik ya da ahşap boyasıyla yenilenir. Korkuluk boyanırken basamaklar ve duvar dipleri ayrıca örtülür.",
      },
      {
        title: "Sakinlerle birlikte çalışmak",
        text: "Ortak alan işinde iyi boya kadar iyi iletişim de önemlidir. Çalışma saatlerini sabah ve akşam yoğunluğunu gözeterek belirliyor, hangi gün hangi katta olacağımızı duyuruda yazıyoruz. Islak boyalı bölümler işaretlenir, geçiş yolu açık tutulur. Asansörlü binalarda asansör kabini ve kapıları da koruma altına alınır.",
      },
    ],
    duration: "Asansörlü, 5–6 katlı bir apartmanın merdiven ve ortak alanları genellikle 4–6 iş gününde tamamlanır.",
    faqs: [
      {
        q: "Merdiven boyası için yönetim kararı gerekir mi?",
        a: "Merdiven ve ortak alanlar tüm kat maliklerine aittir. Boyama genellikle yönetim planınıza göre yönetici ya da kat malikleri kurulu kararıyla yapılır. Toplantıdan önce yazılı teklifimizi iletiyoruz, böylece karar net bir rakam üzerinden alınır.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Apartman ve site yönetimlerine fatura kesiyor, istenirse sözleşme yapıyoruz. Ödeme aşamaları teklifte yazılı olarak yer alır.",
      },
      {
        q: "Merdivende hangi renk daha uzun temiz kalır?",
        a: "Tamamen beyaz merdiven duvarları kısa sürede kirli görünür. Bej, açık gri ya da taş tonları ve alt bölümde biraz daha koyu bir şerit iyi sonuç verir. Rengi kartela üzerinden yönetimle birlikte seçebiliriz.",
      },
      {
        q: "Boya kokusu sakinleri rahatsız eder mi?",
        a: "Su bazlı iç cephe boyalarının kokusu düşüktür. Merdiven boşluğunun pencerelerini açık tutarak havalandırıyoruz, koku genellikle kısa sürede dağılır. Korkuluktaki metal boya daha kokulu olabileceği için bu kısmı havalandırmayı gözeterek planlıyoruz.",
      },
      {
        q: "Hangi saatlerde çalışıyorsunuz?",
        a: "Genellikle hafta içi gündüz çalışıyoruz ve sabah, akşam saatlerindeki yoğun giriş çıkışa göre plan yapıyoruz. Binanın ihtiyacına göre hafta sonu çalışma da konuşulabilir.",
      },
      {
        q: "Sadece giriş katını boyatabilir miyiz?",
        a: "Evet. Bina girişi, posta kutularının olduğu bölüm ya da tek bir kat ayrı ayrı boyanabilir. Bütçeye göre aşamalı bir plan yapıp her aşamayı ayrı yazılı teklifle sunuyoruz.",
      },
    ],
    b2b: false,
  },

  // 8. OFİS
  {
    slug: "ofis-boyama",
    category: "is-yeri-boyama",
    name: "Ofis Boyama",
    shortName: "Ofis",
    menuDescription: "Mesai dışı ve hafta sonu, faturalı ve sözleşmeli",
    metaTitle: "Ofis Boyama İstanbul | Hafta Sonu, Faturalı | Boya Ustanız",
    metaDescription: "İstanbul'da ofis boyama: mesai dışı, gece veya hafta sonu çalışma, faturalı ve sözleşmeli hizmet. Masa ve cihazlar örtülür, sabah temiz ofis. Ücretsiz keşif.",
    h1: "İstanbul'da Ofis Boyama",
    lead: "Ofisinizi mesai saatleri dışında, gece ya da hafta sonu boyuyoruz. Masa ve cihazlar örtülür; faturalı, sözleşmeli hizmetle ekibiniz sabah temiz bir ofise döner.",
    protection: ["Masa ve cihazlar örtülür", "Mesai dışı, hafta sonu çalışma", "Sabaha temiz, havalandırılmış"],
    promise: {
      title: "Sözleşmedeki fiyat, takvim ve garanti",
      text: "Kapsamı, çalışma saatlerini, teslim tarihini ve fiyatı sözleşmeye yazıyoruz; siz yeni bir alan eklemedikçe fatura teklifle aynı çıkar. Her etabın sonunda alan toplanmış ve kullanılabilir halde teslim edilir. Uygulamadan kaynaklı her sorun yazılı işçilik garantisi kapsamında düzeltilir.",
    },
    fears: [
      {
        fear: "Boya için ofisi bir gün bile kapatamayız.",
        answer: "Kapatmanıza gerek yok. Mesai dışında, gece ya da hafta sonu çalışıyor, büyük ofislerde işi etaplara bölüp her sabah kullanılabilir alan teslim ediyoruz.",
      },
      {
        fear: "Bilgisayarlar, dosyalar, sunucu odası zarar görür mü?",
        answer: "Masalar, bilgisayarlar ve dolaplar hışır örtüyle kapatılır, kablo ve cihazların yeri değiştirilmez. Sunucu odası gibi hassas alanların planını bilgi işlem ekibinizle birlikte yapıyoruz.",
      },
      {
        fear: "Faturasız, sözleşmesiz işe muhasebe onay vermez.",
        answer: "Tüm ofis işlerinde fatura kesiyor, kapsamı ve takvimi içeren sözleşme yapıyoruz. Teklifi satın alma sürecinize uygun biçimde iletebiliriz.",
      },
      {
        fear: "Sabah ofis boya kokarsa çalışanlar rahatsız olur.",
        answer: "Düşük kokulu su bazlı boyalar kullanıyor, son katı mümkün olduğunca erken bitirip ofisi havalandırarak teslim ediyoruz.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve kurumsal yazılı teklif",
      "Mesai dışı, gece veya hafta sonu çalışma planı",
      "Masa, dolap ve cihazların hışır örtüyle korunması",
      "Zemin, halıfleks ve cam bölmelerin maskelenmesi",
      "Duvar tamiri, zımpara, astar ve 2 kat silinebilir boya",
      "Her etap sonunda temizlik ve kullanılabilir alan teslimi",
      "Faturalı, sözleşmeli hizmet ve yazılı işçilik garantisi",
    ],
    extras: [
      "Kurumsal renkte vurgu duvarı",
      "Toplantı odasına yazı tahtası boyası",
      "Kapı, kasa ve süpürgelik boyama",
      "Alçıpan bölme ve tavan boyama",
      "Dönemsel rötuş ve bakım boyası",
    ],
    steps: [
      {
        title: "Keşif ve kurumsal teklif",
        text: "Ofisi geziyor; metrajı, yoğun kullanılan alanları ve çalışma kısıtlarını not alıyoruz. Teklif ve iş programı yazılı, faturalı ve sözleşmeye hazır şekilde iletilir.",
      },
      {
        title: "Etap ve saat planı",
        text: "Hangi alanın hangi gece ya da hafta sonu boyanacağını birlikte belirliyoruz. Bina yönetimi, güvenlik ve giriş izinleri önceden ayarlanır.",
      },
      {
        title: "Koruma ve hazırlık",
        text: "Masalar ve cihazlar örtülür, zemin kaplanır, priz ve anahtar kapakları sökülür. Darbe izleri ve dübel delikleri macunlanıp zımparalanır.",
      },
      {
        title: "Etap etap boya",
        text: "Duvarlar astarın ardından iki kat silinebilir boyayla boyanır. Her etap, bir sonraki mesai başlangıcına kadar bitecek şekilde planlanır.",
      },
      {
        title: "Temizlik ve sabah teslim",
        text: "Örtüler toplanır, zemin süpürülür, masalar yerine konur, alan havalandırılır. Ofis yöneticinizle birlikte kontrol edip teslim tutanağını imzalıyoruz.",
      },
    ],
    details: [
      {
        title: "İş akışını durdurmadan",
        text: "Büyük ofislerde işi bölgelere ayırıyoruz: bir gece toplantı odaları, bir gece açık ofis, hafta sonu koridor ve ortak alanlar gibi. Her etabın sonunda alan temizlenmiş, eşyalar yerine konmuş ve havalandırılmış olarak teslim edilir. Ekibiniz sabah geldiğinde ortada boya kovası ya da örtü görmez. Etap takvimi sözleşmeye yazılır.",
      },
      {
        title: "Ofis için doğru boya",
        text: "Koridorlar, mutfak ve toplantı odaları ofisin en çok iz alan yerleridir. Buralarda silinebilir, leke tutmayan ve sürtünmeye dayanıklı ürünler kullanıyoruz. Çalışma alanlarında yansımayı azaltan mat ya da ipek mat yüzeyler göz yorgunluğunu da azaltır. Kurumsal renklerinizi kartelada eşleştirip vurgu duvarlarında uygulayabiliriz.",
      },
      {
        title: "Kurumsal süreçlere uyum",
        text: "Satın alma birimlerinin istediği teklif biçimi, sözleşme ve fatura konusunda esnek çalışıyoruz. Plaza ve iş merkezlerinde bina yönetiminin çalışma saatlerine, yük asansörü ve giriş kurallarına uyuyoruz. İşin başından teslimine kadar tek bir sorumlu kişi sizin muhatabınız olur.",
      },
    ],
    duration: "200 m² civarındaki bir ofis genellikle 3–4 gece ya da 2 hafta sonu çalışmayla, mesaiyi kesintiye uğratmadan teslim edilir.",
    faqs: [
      {
        q: "Gece ve hafta sonu çalışmak fiyatı artırır mı?",
        a: "Çalışma saatleri keşifte netleşir ve teklif buna göre hazırlanır. Mesai dışı çalışma baştan fiyata dahil edilir. İş sırasında ayrıca ücret çıkmaz.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Tüm kurumsal işlerde fatura kesiyor; kapsam, takvim, ödeme ve garanti koşullarını içeren sözleşme yapıyoruz.",
      },
      {
        q: "Plazadaki ofis için bina yönetiminin izni nasıl alınır?",
        a: "Çoğu plazada mesai dışı çalışma için bina yönetimine ekip listesi ve çalışma saatleri bildirilir. Bu bilgileri hazırlayıp sizinle birlikte yönetime iletiyoruz.",
      },
      {
        q: "Çalışanlar boyanan alana ne zaman dönebilir?",
        a: "Su bazlı boyalar birkaç saatte kurur. Gece biten bir alanı sabah havalandırılmış halde teslim ediyoruz; çalışanlar normal şekilde masalarına dönebilir.",
      },
      {
        q: "Kurumsal renklerimizi kullanabilir misiniz?",
        a: "Evet. Kurumsal kimliğinizdeki rengi kartelada en yakın tonla eşleştiriyor, önce küçük bir alanda deneme yapıyoruz. Onayınızdan sonra vurgu duvarlarına uyguluyoruz.",
      },
      {
        q: "Sadece toplantı odası ya da resepsiyon için gelir misiniz?",
        a: "Evet. Tek bir oda ya da resepsiyon alanı için de aynı koruma ve temizlik düzeniyle çalışıyoruz. Bu tür küçük işler genellikle tek gecede ya da tek hafta sonunda biter.",
      },
    ],
    b2b: true,
  },

  // 9. MAĞAZA VE DÜKKAN
  {
    slug: "magaza-dukkan-boyama",
    category: "is-yeri-boyama",
    name: "Mağaza ve Dükkan Boyama",
    shortName: "Mağaza ve dükkan",
    menuDescription: "Kapanıştan sonra boya, sabah açılışa hazır dükkan",
    metaTitle: "Mağaza ve Dükkan Boyama İstanbul | Boya Ustanız",
    metaDescription: "İstanbul'da mağaza ve dükkan boyama: kapanıştan sonra gece veya hafta sonu çalışma, raf ve ürünler örtülür. Faturalı, sözleşmeli hizmet, açılışa temiz dükkan.",
    h1: "Mağaza ve Dükkan Boyama",
    lead: "Dükkanınızı kepenk indikten sonra, gece ya da kapalı olduğunuz gün boyuyoruz. Raflar ve ürünler örtülür; faturalı hizmetle sabah açılışa temiz bir mağaza bırakırız.",
    protection: ["Raf ve ürünler örtülür", "Kapanıştan sonra, gece çalışma", "Sabah açılışa temiz dükkan"],
    promise: {
      title: "Kapalı saatte iş, sabit fiyat",
      text: "Çalışma saatlerini kapanış ve açılış saatlerinize göre planlıyor, fiyatı ve takvimi yazılı teklife bağlıyoruz. Siz yeni bir alan eklemedikçe fatura teklifle aynıdır. İş yazılı işçilik garantisiyle teslim edilir; uygulamadan kaynaklı bir sorun olursa yine kapalı saatlerde gelip düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Dükkanı kapatırsam o günün cirosu gider.",
        answer: "Kapatmanıza gerek yok. Kapanıştan sonra ya da haftalık kapalı gününüzde çalışıyor, sabah açılıştan önce alanı toplayıp teslim ediyoruz.",
      },
      {
        fear: "Ürünlerim, vitrinim boya ya da toz olur mu?",
        answer: "Raflar, teşhir üniteleri ve ürünler hışır örtüyle sarılır, vitrin camları maskelenir. Gerekirse ürünleri sizinle belirlediğimiz bir köşeye toplayıp örtüyoruz.",
      },
      {
        fear: "Sabah müşteri boya kokusu alırsa kötü olur.",
        answer: "Düşük kokulu su bazlı boyalar kullanıyor, son katı açılıştan yeterince önce bitirip dükkanı havalandırıyoruz.",
      },
      {
        fear: "Faturasız iş yaptıramam, gider göstermem lazım.",
        answer: "Tüm işletme işlerinde fatura kesiyoruz. İstenirse kapsamı ve takvimi içeren sözleşme de yapıyoruz.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve faturalı, yazılı sabit teklif",
      "Kapanış sonrası, gece ya da kapalı günde çalışma",
      "Raf, teşhir ünitesi ve ürünlerin örtülmesi",
      "Vitrin camı, zemin ve aydınlatmanın maskelenmesi",
      "Darbe izi ve deliklerin tamiri, zımpara ve astar",
      "Duvar ve tavanlara 2 kat silinebilir boya",
      "Açılış öncesi temizlik ve havalandırma",
      "Yazılı işçilik garantisi",
    ],
    extras: [
      "Kepenk ve dükkan önü boyama",
      "Marka renginde vurgu duvarı",
      "Depo ve personel alanı boyama",
      "Metal raf ve aksama metal boya",
      "Vitrin çerçevesi ve tabela altı boyama",
    ],
    steps: [
      {
        title: "Keşif ve saat planı",
        text: "Dükkanı geziyor, metrajı ve ürün yerleşimini not alıyoruz. Kapanış, açılış ve kapalı gün bilgilerinize göre çalışma takvimi yazılı teklife eklenir.",
      },
      {
        title: "Ürün ve raf koruma",
        text: "Kapanıştan sonra ürünler ve raflar örtülür, vitrin ve zemin bantlanır. Kasa, ödeme terminali ve elektronik cihazlar ayrıca kapatılır.",
      },
      {
        title: "Tamir ve hazırlık",
        text: "Raf sökümünden kalan delikler, darbe izleri ve çatlaklar macunlanıp zımparalanır. Tozu alınan yüzeylere gereken yerlerde astar atılır.",
      },
      {
        title: "Gece boyunca boya",
        text: "Duvar ve tavanlar iki kat boyanır. Büyük mağazalarda iş bölümlere ayrılır, her gece biten bölüm teslim edilir.",
      },
      {
        title: "Açılışa hazır teslim",
        text: "Örtüler toplanır, zemin süpürülüp silinir, yerinden aldığımız her şey yerine konur. Dükkan havalandırılmış ve açılışa hazır halde teslim edilir.",
      },
    ],
    details: [
      {
        title: "Satışı durdurmadan boyama",
        text: "Perakendede bir günlük kapanış bile hesaplanabilir bir kayıptır. Bu yüzden çalışmayı kapanıştan sonraya, gece saatlerine ya da haftalık kapalı gününüze yerleştiriyoruz. Büyük mağazalarda reyon reyon ilerleyerek her sabah satışa açık bir mağaza bırakıyoruz. AVM içindeki dükkanlarda AVM yönetiminin tadilat kurallarına göre izin sürecini birlikte yürütüyoruz.",
      },
      {
        title: "Dükkan için dayanıklı boya",
        text: "Mağaza duvarları müşteri teması, raf sürtmesi ve sık temizlik görür. Bu nedenle silinebilir ve leke tutmayan iç cephe boyaları, yoğun temas alanlarında daha dayanıklı ipek mat yüzeyler öneriyoruz. Ürünün rengini doğru gösteren nötr tonlarla marka renginizi taşıyan vurgu duvarlarını birlikte planlayabiliriz.",
      },
      {
        title: "Dükkan önü ve kepenk",
        text: "Dükkanın dışı, müşterinin içeri girmeden önce gördüğü yüzdür. Metal kepenk ve aksamda pas temizliğinden sonra antipas ve metal boya, sıvalı dükkan önü yüzeylerde dış cephe boyası uygulanır. Dış işlerde kaldırım örtü ve şeritle korunur, çalışma mümkünse yaya trafiğinin az olduğu saatlerde yapılır.",
      },
    ],
    duration: "Orta büyüklükte bir dükkan genellikle 1–2 gece çalışmayla, mağaza bir gün bile kapanmadan boyanır.",
    faqs: [
      {
        q: "Gece çalışırken dükkanın güvenliği nasıl sağlanıyor?",
        a: "Anahtar teslimi ve alarm gibi konuları sizin belirlediğiniz kişiyle yürütüyoruz. Çalışma süresince ekipte tek bir sorumlu bulunur ve giriş çıkış saatlerini size bildiririz. İsterseniz çalışma sırasında işletmenizden biri de bulunabilir.",
      },
      {
        q: "AVM'deki mağazada çalışabiliyor musunuz?",
        a: "Evet. AVM yönetimlerinin istediği çalışma izni, ekip listesi ve çalışma saatlerine uyuyoruz. İzin başvurusu için gereken bilgileri sizin adınıza hazırlıyoruz.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Her işletme işi faturalı yapılır. İstenirse kapsam, takvim ve ödeme koşullarını içeren bir sözleşme imzalanır.",
      },
      {
        q: "Ürünleri raflardan indirmemiz gerekiyor mu?",
        a: "Genellikle hayır; raflar ve ürünler yerinde örtülür. Duvara monte rafların arkasındaki duvar da boyanacaksa ürünlerin indirilmesi gerekir. Bunu keşifte birlikte planlıyoruz.",
      },
      {
        q: "Kepenk ve dükkan önü de boyanır mı?",
        a: "Evet, ek hizmet olarak. Metal kepenkte pas temizliği, antipas ve metal boya, sıvalı yüzeylerde dış cephe boyası uygulanır. Bina cephesiyle ilgili kısıtlar varsa önceden yönetimle konuşmanızı öneriyoruz.",
      },
      {
        q: "Mağaza konseptimize uygun renk eşleştirir misiniz?",
        a: "Evet. Marka kılavuzundaki rengi kartelada eşleştirip önce küçük bir deneme alanında gösteriyoruz. Birden fazla şubesi olan işletmelerde renk birliği için aynı ürün ve renk kodunu kullanıyoruz.",
      },
    ],
    b2b: true,
  },

  // 10. KAFE VE RESTORAN
  {
    slug: "kafe-restoran-boyama",
    category: "is-yeri-boyama",
    name: "Kafe ve Restoran Boyama",
    shortName: "Kafe ve restoran",
    menuDescription: "Servis dışı saatlerde, mutfağa uygun yıkanabilir boya",
    metaTitle: "Kafe ve Restoran Boyama İstanbul | Boya Ustanız",
    metaDescription: "İstanbul'da kafe ve restoran boyama: kapalı gün veya gece çalışma, mutfakta yıkanabilir boya, masa ve ekipman örtülür. Faturalı, sözleşmeli, iş garantili.",
    h1: "Kafe ve Restoran Boyama",
    lead: "Kafe ve restoranınızı servis saatleri dışında boyuyoruz. Masalar, bar ve mutfak ekipmanı örtülür; faturalı, sözleşmeli hizmetle bir sonraki servise temiz bir salon bırakırız.",
    protection: ["Masa, bar ve tezgah örtülür", "Servis saatleri dışında çalışma", "Servise hazır, havalandırılmış"],
    promise: {
      title: "Servisi kaçırmadan, sabit fiyatla",
      text: "Çalışma saatlerini servis düzeninize göre yazılı teklife ve sözleşmeye bağlıyoruz. Siz yeni bir alan eklemedikçe fatura teklifle aynıdır. İş yazılı işçilik garantisiyle teslim edilir; uygulamadan kaynaklı bir sorun olursa yine kapalı saatlerde gelip düzeltiyoruz.",
    },
    fears: [
      {
        fear: "Salonu kapatırsak rezervasyonları kaybederiz.",
        answer: "Kapatmanız gerekmiyor. Haftalık kapalı gününüzde, gece kapanıştan sonra ya da açılış öncesi saatlerde çalışıyor, salonu servis başlamadan toparlıyoruz.",
      },
      {
        fear: "Mutfaktaki ekipman ve gıdalar boya, toz görür mü?",
        answer: "İşe başlamadan açık gıdaların kaldırılmasını rica ediyoruz; tezgah, ocak ve ekipman naylon örtüyle tamamen kapatılır. Zımpara yapılan bölümler ayrıca örtülerek tozun yayılması önlenir.",
      },
      {
        fear: "Müşteri boya kokusu alırsa itibarımız zedelenir.",
        answer: "Düşük kokulu su bazlı boyalar kullanıyor, son katı servisten yeterince önce bitirip mekanı havalandırıyoruz.",
      },
      {
        fear: "Mutfak duvarı birkaç ayda yine yağlanıp kararır mı?",
        answer: "Mutfak ve servis alanlarında yağa, buhara ve sık yıkamaya dayanıklı boyalar kullanıyoruz. Bu yüzeyler deterjanlı bezle temizlenebilir.",
      },
    ],
    includes: [
      "Ücretsiz keşif ve faturalı, yazılı sabit teklif",
      "Kapalı gün, gece ya da servis öncesi çalışma planı",
      "Masa, sandalye, bar ve mutfak ekipmanının örtülmesi",
      "Duvarların yağ ve isten arındırılması",
      "Çatlak ve darbe tamiri, zımpara, leke kapatıcı astar",
      "Salonda silinebilir, mutfakta yıkanabilir 2 kat boya",
      "Servis öncesi temizlik ve havalandırma",
      "Sözleşmeli hizmet ve yazılı işçilik garantisi",
    ],
    extras: [
      "Konsepte uygun vurgu duvarı ve renk çalışması",
      "Menü için kara tahta boyalı duvar",
      "Teras ve dış oturma alanı boyama",
      "Tuvalet ve personel alanı boyama",
      "Ahşap bank ve dekor elemanı boyama",
    ],
    steps: [
      {
        title: "Keşif ve servis planı",
        text: "Mekanı servis saatleri dışında geziyoruz. Salon, mutfak ve tuvaletleri ayrı ayrı inceleyip çalışma saatlerini içeren yazılı teklif hazırlıyoruz.",
      },
      {
        title: "Örtme ve mutfak koruma",
        text: "Masa ve sandalyeler toplanıp örtülür, bar ve tezgah kapatılır. Mutfak ekipmanı, davlumbaz ve tezgahlar naylonla tamamen sarılır.",
      },
      {
        title: "Yağ temizliği ve tamir",
        text: "Yağ ve is tutmuş duvarlar temizlenir; aksi halde boya tutmaz. Çatlaklar macunlanır, lekeli yüzeylere leke kapatıcı astar atılır.",
      },
      {
        title: "Servis dışında boya",
        text: "Salon silinebilir, mutfak yıkanabilir boyayla iki kat boyanır. Büyük mekanlarda iş bölümlere ayrılır, servis düzeni bozulmadan ilerlenir.",
      },
      {
        title: "Servise hazır teslim",
        text: "Örtüler kaldırılır, zemin süpürülüp silinir, masa düzeni geri kurulur. Mekan havalandırılmış halde, sizinle birlikte kontrol edilerek teslim edilir.",
      },
    ],
    details: [
      {
        title: "Mutfak ve ıslak alanlar",
        text: "Mutfakta duvarlar sürekli yağ, buhar ve sık temizlik görür. Bu alanlarda yıkanabilir, buhara ve yağa dayanıklı ürünler kullanıyor, yüzeyi önce yağ çözücüyle temizliyoruz. Yağlı yüzeye atılan boya kısa sürede kabarır; temizlik adımını bu yüzden atlamıyoruz. Gıda işletmelerinden beklenen açık renkli, kolay silinen yüzeyleri göz önünde bulunduruyoruz.",
      },
      {
        title: "Salon ve konsept",
        text: "Salonda renk, mekanın havasını doğrudan belirler. Sıcak tonları, koyu vurgu duvarlarını ya da kara tahta boyalı menü duvarını konseptinize göre planlıyoruz. Masa ve sandalye sürtünen duvar diplerinde daha dayanıklı, silinebilir yüzey öneriyoruz. Renkleri Filli Boya gibi markaların kartelasından birlikte seçebiliriz.",
      },
      {
        title: "Zamanlama ve hijyen",
        text: "Çalışmayı servis saatlerinin dışına yerleştiriyoruz: haftalık kapalı gün, gece kapanıştan sonrası ya da öğle servisi olmayan mekanlarda sabah saatleri. Her vardiyanın sonunda örtüler toplanır, zemin silinir, mekan havalandırılır. Mutfakta açık gıda kalmadığını ve ekipmanın kapatıldığını işe başlamadan sizinle birlikte kontrol ediyoruz. Böylece bir sonraki servis normal düzende başlar.",
      },
    ],
    duration: "Orta büyüklükte bir kafe genellikle tek kapalı gün ya da 2 gece çalışmayla, servis aksamadan boyanır.",
    faqs: [
      {
        q: "Hangi saatlerde çalışıyorsunuz?",
        a: "Mekanınızın düzenine göre: haftalık kapalı gününüzde, gece kapanıştan sonra ya da açılış öncesi sabah saatlerinde. Çalışma saatleri teklifte ve sözleşmede yazılı olur, fiyata baştan dahildir.",
      },
      {
        q: "Mutfakta yıkanabilir boya şart mı?",
        a: "Mutfakta yağ, buhar ve sık temizlik nedeniyle sıradan bir iç cephe boyası kısa sürede bozulur. Yıkanabilir, yağa ve neme dayanıklı ürünler hem daha uzun dayanır hem de temizliği kolaylaştırır.",
      },
      {
        q: "Faturalı ve sözleşmeli çalışıyor musunuz?",
        a: "Evet. Tüm işletme işlerinde fatura kesiyor; kapsam, çalışma saatleri, teslim tarihi ve garanti koşullarını içeren sözleşme yapıyoruz.",
      },
      {
        q: "Boya kokusu mekana ya da yemeğe siner mi?",
        a: "Su bazlı, düşük kokulu boyalar kullanıyor ve son katı servisten yeterince önce bitiriyoruz. Mekanı havalandırarak teslim ettiğimiz için servis başladığında genellikle belirgin bir koku kalmaz.",
      },
      {
        q: "Teras ve dış oturma alanı da boyanır mı?",
        a: "Evet, ek hizmet olarak. Dış alanda dış cephe boyası, metal korkuluk ve aksamda antipas ve metal boya kullanılır. Dış işler hava şartlarına göre planlanır.",
      },
      {
        q: "Kara tahta menü duvarı yapıyor musunuz?",
        a: "Evet. Kara tahta boyasıyla tebeşirle yazılabilen bir menü duvarı uygulanabilir. Yüzeyin pürüzsüz olması gerektiği için önce zımpara ve astar yapıyor, ardından kara tahta boyasını katlar halinde uyguluyoruz.",
      },
    ],
    b2b: true,
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
