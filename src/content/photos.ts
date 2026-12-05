import type { StaticImageData } from "next/image";
import type { CategorySlug, ServiceSlug } from "@/content/catalog";

import daire from "@/assets/foto/hizmet/daire-boyama.jpg";
import tekOda from "@/assets/foto/hizmet/tek-oda-ve-vurgu-duvari.jpg";
import kapi from "@/assets/foto/hizmet/kapi-kasa-supurgelik-boyama.jpg";
import mutfak from "@/assets/foto/hizmet/mutfak-dolabi-boyama.jpg";
import disCephe from "@/assets/foto/hizmet/dis-cephe-boyama.jpg";
import merdiven from "@/assets/foto/hizmet/apartman-merdiven-boyama.jpg";
import ofis from "@/assets/foto/hizmet/ofis-boyama.jpg";
import magaza from "@/assets/foto/hizmet/magaza-dukkan-boyama.jpg";
import kafe from "@/assets/foto/hizmet/kafe-restoran-boyama.jpg";
import katEv from "@/assets/foto/kategori/ev-boyama.jpg";
import katBina from "@/assets/foto/kategori/bina-boyama.jpg";
import katIsYeri from "@/assets/foto/kategori/is-yeri-boyama.jpg";
import ortme from "@/assets/foto/koruma/toplama-ve-ortme.jpg";
import zemin from "@/assets/foto/koruma/zemin-koruma.jpg";
import maskeleme from "@/assets/foto/koruma/maskeleme.jpg";
import teslim from "@/assets/foto/koruma/temiz-teslim.jpg";
import kurumsal from "@/assets/foto/kurumsal.jpg";
import kesif from "@/assets/foto/kesif.jpg";

/**
 * Sitedeki fotoğraflar: her hizmet, kategori ve koruma adımı için konuya özel gerçek fotoğraf.
 * Kaynak: Pexels (Pexels lisansı: ücretsiz ticari kullanım, atıf gerekmez). Kimlikler README'de.
 * Kendi iş fotoğraflarınız geldikçe aynı adla src/assets/foto altında değiştirmeniz yeterli.
 * Alternatif metinler sahneyi anlatır; fotoğraftaki kişiler ekibimiz olarak tanıtılmaz.
 */
export type Photo = { src: StaticImageData; alt: string };

export const servicePhotos: Record<ServiceSlug, Photo> = {
  "daire-boyama": { src: daire, alt: "Uzun saplı ruloyla daire duvarını boyayan boya ustası" },
  "tek-oda-ve-vurgu-duvari": { src: tekOda, alt: "Duvarları maviye boyanmış, balkon kapılı boş oda" },
  "kapi-kasa-supurgelik-boyama": { src: kapi, alt: "Ahşap yüzeye fırçayla beyaz boya sürülüyor" },
  "mutfak-dolabi-boyama": { src: mutfak, alt: "Petrol yeşiline boyanmış mutfak dolapları ve ada" },
  "dis-cephe-boyama": { src: disCephe, alt: "İple asılı usta, sarı bina cephesini boyuyor" },
  "apartman-merdiven-boyama": { src: merdiven, alt: "Duvarları beyaz boyalı apartman merdiven boşluğu" },
  "ofis-boyama": { src: ofis, alt: "Bir duvarı koyu maviye boyanmış ofis odası" },
  "magaza-dukkan-boyama": { src: magaza, alt: "Açık renk duvarlı, ferah bir giyim mağazası" },
  "kafe-restoran-boyama": { src: kafe, alt: "Duvarı koyu yeşile boyanmış, bitkilerle süslü kafe" },
};

export const categoryPhotos: Record<CategorySlug, Photo> = {
  "ev-boyama": { src: katEv, alt: "Merdiven üzerinde oda duvarında çalışan boya ustası" },
  "bina-boyama": { src: katBina, alt: "Asma platformda bina duvarını boyayan usta" },
  "is-yeri-boyama": { src: katIsYeri, alt: "Ahşap masalı, açık renk duvarlı ofis" },
};

/** "Önce koruma. Sonra boya." adımları (sırası content/home protectionSteps ile aynı) */
export const protectionPhotos: Photo[] = [
  { src: ortme, alt: "Eşyaları boşaltılmış, zemini örtülüp kenarı bantlanmış, boyaya hazır oda" },
  { src: zemin, alt: "Parke üzerine serilmiş koruma örtüsü ve boya malzemeleri" },
  { src: maskeleme, alt: "Süpürgelik kenarına maskeleme bandı yapıştırılıyor" },
  { src: teslim, alt: "Boyası bitmiş, temizlenmiş aydınlık oda" },
];

export const b2bPhoto: Photo = { src: kurumsal, alt: "Geniş, aydınlık açık ofis çalışma alanı" };

export const surveyPhoto: Photo = { src: kesif, alt: "Şerit metreyle duvarın ölçüsünü alan usta" };
