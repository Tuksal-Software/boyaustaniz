import Link from "next/link";
import type { Metadata } from "next";
import { IconArrowRight } from "@/components/icons";
import { servicesCatalog, serviceHref } from "@/content/catalog";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="bg-paper">
      <div className="container-x grid gap-12 py-20 sm:py-28 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="tape">Hata 404</p>
          <h1 id="nf-title" className="display-lg mt-5">
            Bu duvar burada değil.
          </h1>
          <p className="lede mt-5 max-w-xl text-ink-60">
            Aradığınız sayfa taşınmış ya da hiç olmamış olabilir. Aşağıdan devam edin; fiyatınızı hesaplamak bir dakika sürer.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary">
              Ana sayfaya dön
            </Link>
            <Link href="/fiyat-hesapla" className="btn btn-ghost">
              Fiyat hesapla <IconArrowRight size={20} />
            </Link>
          </div>
        </div>
        <nav aria-label="Hizmetler" className="lg:col-span-5">
          <p className="text-sm font-semibold tracking-[0.12em] text-ink-40 uppercase">Hizmetlerimiz</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6">
            {servicesCatalog.map((s) => (
              <li key={s.slug}>
                <Link href={serviceHref(s)} className="flex min-h-11 items-center gap-2.5 border-b border-ink/10 py-2 text-[0.9375rem] text-ink-80 hover:text-brand">
                  <span aria-hidden="true" className="h-1.5 w-3 flex-none rounded-[2px]" style={{ background: s.swatch }} />
                  {s.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
