import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";
import type { Crumb } from "@/lib/jsonld";

/** İç sayfaların sade başlık alanı (kağıt zemin, cetvel çizgisi). */
export function PageHero({
  title,
  lede,
  crumbs,
  eyebrow,
  children,
  aside,
  size = "lg",
  id = "page-title",
}: {
  /** Geniş ekranda sağ sütunda gösterilecek içerik */
  aside?: ReactNode;
  /** md: araç sayfalarında daha kısa başlık alanı */
  size?: "lg" | "md";
  title: ReactNode;
  lede?: ReactNode;
  crumbs: Crumb[];
  eyebrow?: ReactNode;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <section aria-labelledby={id} className="bg-paper">
      <div className={`container-x pt-7 sm:pt-10 ${size === "md" ? "pb-9 lg:pb-10" : "pb-10 lg:pb-14"} ${aside ? "grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12" : ""}`}>
        <div className={aside ? "lg:col-span-7" : ""}>
          <Breadcrumbs items={crumbs} />
          {eyebrow ? <p className="tape mt-6">{eyebrow}</p> : null}
          <h1 id={id} className={`${size === "md" ? "heading-lg" : "display-lg"} max-w-4xl ${eyebrow ? "mt-5" : "mt-6"}`}>
            {title}
          </h1>
          {lede ? <p className={`lede max-w-2xl text-ink-60 ${size === "md" ? "mt-4" : "mt-5"}`}>{lede}</p> : null}
          {children}
        </div>
        {aside ? <div className="lg:col-span-5">{aside}</div> : null}
      </div>
      <div aria-hidden="true" className="ruler h-3 text-ink/25" />
    </section>
  );
}
