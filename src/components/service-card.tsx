import Image from "next/image";
import Link from "next/link";
import { serviceHref, type CatalogService } from "@/content/catalog";
import { servicePhotos } from "@/content/photos";
import { ServiceIcon } from "./service-icon";
import { IconArrowRight } from "./icons";

/**
 * Izgaradaki kartın görsel genişliği (`sizes`): ≥1280 px'te kapsayıcının içeriği 1200 px'tir.
 * `lg`/`xl`: o kırılımdaki sütun sayısı, `span`: ızgaranın kapsayıcıdaki payı (ör. 9/12 sütun → 0,75).
 */
export function serviceCardSizes(lg: number, xl = lg, span = 1) {
  return `(min-width: 1280px) ${Math.ceil((1200 * span) / xl)}px, (min-width: 1024px) ${Math.ceil((100 * span) / lg)}vw, (min-width: 640px) 50vw, 100vw`;
}

/** Hizmet kartı: konuya özel fotoğraf, altında kartela çipi gibi renk şeridi */
export function ServiceCard({
  service,
  description,
  sizes = serviceCardSizes(3),
}: {
  service: CatalogService;
  description?: string;
  /** Kartın bulunduğu ızgaraya göre (bkz. serviceCardSizes) */
  sizes?: string;
}) {
  const photo = servicePhotos[service.slug];
  return (
    <Link
      href={serviceHref(service)}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.125rem] bg-white shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgb(15_27_61/0.55)]"
    >
      <div className="relative aspect-[2/1] sm:aspect-[16/10]" style={{ background: service.swatch }}>
        <div className="absolute inset-0 overflow-hidden">
          {/* Kart bağlantısının adı başlıktan gelir; fotoğraf burada süs (aynı fotoğraf hizmet sayfasında açıklamasıyla yer alır) */}
          <Image
            src={photo.src}
            alt=""
            fill
            sizes={sizes}
            placeholder="blur"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
          />
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: service.swatch }} />
        <span className="tabular absolute top-3 left-3.5 rounded-[5px] bg-white/90 px-1.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-ink">{service.code}</span>
        <span
          className="absolute right-4 bottom-0 grid size-12 translate-y-1/2 place-items-center rounded-xl bg-ink text-white shadow-[0_8px_16px_-8px_rgb(15_27_61/0.6)] transition-colors group-hover:bg-brand"
          aria-hidden="true"
        >
          <ServiceIcon icon={service.icon} size={24} />
        </span>
        {/* Bant parçası */}
        <span aria-hidden="true" className="absolute -top-1 right-16 h-5 w-12 rotate-[-6deg] rounded-[3px] bg-tape/85 opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col p-5 pt-6">
        <h3 className="text-[1.1875rem] leading-snug font-semibold tracking-tight text-ink">{service.name}</h3>
        {description ? <p className="mt-1.5 text-[0.9375rem] leading-snug text-ink-60">{description}</p> : null}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.9375rem] font-semibold text-brand">
          İncele <IconArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
