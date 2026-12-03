import { site } from "@/config/site";
import type { QA } from "@/components/ui/faq-list";

export const fearsAndAnswers = [
  {
    fear: "Eşyalarım boya olur mu?",
    answer:
      "Mobilyalar hışır örtüyle sarılır, zemin örtülür, kenarlar maskeleme bandıyla kapatılır. Bir damla bile kaçarsa temizliği bizden.",
  },
  {
    fear: "Usta söylediği gün gelir mi?",
    answer:
      "Başlangıç günü ve saati yazılı teklifte yer alır. Bir aksilik olursa sizi kapıda bekletmeyiz; bir gün önceden arayıp haber veririz.",
  },
  {
    fear: "Fiyat sonradan artar mı?",
    answer:
      "Çatlak, rutubet, macun gerektiren her yüzey keşifte not edilir ve teklife girer. Siz yeni iş eklemedikçe fiyat değişmez.",
  },
  {
    fear: "İş bitince temizliği kim yapacak?",
    answer:
      "Her akşam toparlarız. Son gün bantları söker, zemini süpürüp siler, eşyaları yerine koyar ve evi sizinle birlikte kontrol ederiz.",
  },
] as const;

export const protectionSteps = [
  {
    title: "Toplama ve örtme",
    text: "Mobilyalar odanın ortasına alınır, hışır örtüyle eksiksiz sarılır. Dolap ve kitaplıklar yerinde örtülür.",
  },
  {
    title: "Zemin koruma",
    text: "Parke, halı ve seramik koruma örtüsüyle kaplanır; örtünün kenarları süpürgeliğe bantlanır, kaymaz.",
  },
  {
    title: "Maskeleme",
    text: "Priz ve anahtar kapakları sökülür. Kasa, pencere, tavan köşesi ve süpürgelik kenarları maskeleme bandıyla kapatılır.",
  },
  {
    title: "Temiz teslim",
    text: "Bantlar boya kurumadan dikkatle sökülür, keskin bir çizgi kalır. Zemin süpürülür, silinir, eşyalar yerine konur.",
  },
] as const;

export const processSteps = [
  { title: "Arayın ya da yazın", text: "Telefon, WhatsApp ya da form. Ne boyatmak istediğinizi kısaca anlatın, fotoğraf gönderebilirsiniz." },
  { title: "Ücretsiz keşif", text: "Size uyan gün ve saatte gelir, ölçü alır, duvarları inceler, renk kartelasını birlikte açarız." },
  { title: "Yazılı sabit teklif", text: "Kapsam, malzeme, başlangıç ve teslim günü, toplam fiyat. Hepsi yazılı. Sonradan değişmez." },
  { title: "Koruma ve uygulama", text: "Önce örtü ve bant, sonra alçı, zımpara, astar ve 2 kat boya. Her akşam toparlık." },
  { title: "Teslim ve garanti", text: `Evi birlikte gezer, rötuşları anında yaparız. ${site.guaranteeMonths / 12} yıl yazılı işçilik garantisi.` },
] as const;

export const homeFaqs: QA[] = [
  {
    q: "Keşif gerçekten ücretsiz mi?",
    a: "Evet. İstanbul'un 39 ilçesinde keşif ücretsizdir ve sizi hiçbir şeye bağlamaz. Ölçü alır, duvarları inceler, isterseniz renk kartelasını birlikte açarız; teklifi yazılı olarak iletiriz.",
  },
  {
    q: "Fiyat sonradan değişir mi?",
    a: "Hayır. Keşifte gördüğümüz çatlak, rutubet ve hazırlık gerektiren her yüzeyi teklife yazarız. Teklifte yazan fiyat, iş bitince ödediğiniz fiyattır. Fiyat yalnızca siz yeni bir iş eklerseniz değişir; o da önce yazılı olarak onayınıza sunulur.",
  },
  {
    q: "Eşyalı evde nasıl çalışıyorsunuz?",
    a: "Mobilyaları odanın ortasına toplayıp hışır örtüyle sarıyoruz, zemini koruma örtüsüyle kaplıyor, kenarları maskeleme bandıyla kapatıyoruz. Oda oda ilerlediğimiz için ev yaşanabilir kalır; her akşam çalışılan alanı toparlıyoruz.",
  },
  {
    q: "2+1 bir daire kaç günde boyanır?",
    a: "Eşyalı bir 2+1 daire, duvarların durumuna göre genellikle 2–3 iş gününde teslim edilir. Boş dairede bu süre kısalır. Kesin süre ve başlangıç günü yazılı teklifte yer alır.",
  },
  {
    q: "Boyayı kim alıyor, hangi markaları kullanıyorsunuz?",
    a: "İsterseniz boya dahil fiyat veririz, isterseniz siz alırsınız ve yalnızca işçilik ödersiniz. Filli Boya başta olmak üzere bilinen markaların ürünlerini kullanıyoruz; kullanılacak ürün ve renk kodu teklifte yazar.",
  },
  {
    q: "Garanti neyi kapsıyor?",
    a: `Teslimden sonra ${site.guaranteeMonths / 12} yıl boyunca işçilikten kaynaklanan kabarma, dökülme, rulo izi ya da çatlak gibi sorunları ücretsiz düzeltiriz. Bina kaynaklı rutubet, su kaçağı ve darbe gibi dış etkenler kapsam dışıdır; keşifte bunları ayrıca belirtiriz.`,
  },
  {
    q: "Ofis ve dükkânlar için fatura kesiyor musunuz?",
    a: "Evet. İş yerleri ve apartman yönetimleri için faturalı ve istenirse sözleşmeli çalışıyoruz. İşinizin durmaması için mesai saatleri dışında, gece ya da hafta sonu çalışabiliyoruz.",
  },
  {
    q: "Ödemeyi nasıl yapıyorum?",
    a: "Ödemeyi nakit, havale/EFT ya da kredi kartıyla yapabilirsiniz. Ödeme planı teklifte yazar; işin tamamı bitip teslim kontrolü yapılmadan son ödeme istenmez.",
  },
];
