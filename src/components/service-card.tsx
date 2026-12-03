import Link from "next/link";
import type { CatalogService } from "@/content/catalog";
import { serviceHref } from "@/content/catalog";
import { ServiceIcon } from "./service-icon";
import { IconArrowRight } from "./icons";

/** Boya kartelası çipi görünümünde hizmet kartı */
export function ServiceCard({ service, description }: { service: CatalogService; description?: string }) {
  return (
    <Link
      href={serviceHref(service)}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.125rem] bg-white shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgb(15_27_61/0.55)]"
    >
      <div className="relative h-28 sm:h-32" style={{ background: service.swatch }}>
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
