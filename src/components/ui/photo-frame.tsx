import Image from "next/image";
import type { Photo } from "@/content/photos";

/**
 * Bölümlerde konuya özel fotoğraf: yuvarlak köşeli çerçeve, köşesinde maskeleme bandı.
 * `sizes` sütun genişliğine göre verilmeli (gereksiz büyük görsel inmesin).
 */
export function PhotoFrame({
  photo,
  sizes,
  className = "",
  aspect = "aspect-[3/2]",
  tape = true,
}: {
  photo: Photo;
  sizes: string;
  className?: string;
  /** Tailwind en-boy oranı sınıfları */
  aspect?: string;
  tape?: boolean;
}) {
  return (
    <figure className={`relative ${className}`}>
      <div className={`relative overflow-hidden rounded-2xl bg-paper-2 shadow-card ${aspect}`}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} placeholder="blur" className="object-cover" />
      </div>
      {tape ? (
        <span aria-hidden="true" className="absolute -top-2 left-6 h-6 w-20 rotate-[-4deg] rounded-[3px] bg-tape/90 shadow-[0_2px_6px_-2px_rgb(15_27_61/0.35)]" />
      ) : null}
    </figure>
  );
}
