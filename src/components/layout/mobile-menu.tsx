"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categoriesCatalog, categoryHref, serviceHref, servicesIn } from "@/content/catalog";
import { ServiceIcon } from "@/components/service-icon";
import { IconArrowRight, IconChevronDown, IconClose, IconMenu, IconPhone, IconWhatsApp } from "@/components/icons";
import { site, telHref, whatsappHref } from "@/config/site";
import { primaryNav, secondaryNav } from "./nav-data";

export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-3.5 text-[0.9375rem] font-medium text-white"
      >
        <IconMenu size={20} />
        {/* 360 px'ten dar ekranda logo ile sığsın diye yalnızca simge (ad ekran okuyucuda kalır) */}
        <span className="max-[359px]:sr-only">Menü</span>
      </button>

      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) setOpen(false);
        }}
        aria-label="Site menüsü"
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-paper p-0 text-ink backdrop:bg-ink/50 backdrop:backdrop-blur-[2px] open:animate-[rise_0.35s_var(--ease-roll)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 flex-none items-center justify-between border-b border-ink/10 px-5">
            <span className="text-sm font-medium text-ink-60">Menü</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-11 items-center justify-center rounded-lg bg-ink/5"
              aria-label="Menüyü kapat"
            >
              <IconClose size={22} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 pt-5 pb-8" aria-label="Mobil menü">
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/ucretsiz-kesif" className="btn btn-primary btn-sm">
                Ücretsiz keşif
              </Link>
              <Link href="/fiyat-hesapla" className="btn btn-tape btn-sm">
                Fiyat hesapla
              </Link>
            </div>

            <p className="mt-7 mb-2 text-xs font-semibold tracking-[0.12em] text-ink-40 uppercase">Hizmetler</p>
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {categoriesCatalog.map((cat) => (
                <li key={cat.slug}>
                  <details className="group" open={pathname?.startsWith(categoryHref(cat.slug))}>
                    <summary className="flex min-h-14 items-center justify-between text-[1.125rem] font-semibold">
                      {cat.name}
                      <IconChevronDown size={20} className="transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="pb-3">
                      <li>
                        <Link
                          href={categoryHref(cat.slug)}
                          className="flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-brand"
                        >
                          Tüm {cat.name.toLocaleLowerCase("tr-TR")} hizmetleri <IconArrowRight size={16} />
                        </Link>
                      </li>
                      {servicesIn(cat.slug).map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={serviceHref(s)}
                            className="flex min-h-12 items-center gap-3 text-[1rem]"
                            aria-current={pathname === serviceHref(s) ? "page" : undefined}
                          >
                            <ServiceIcon icon={s.icon} size={20} className="text-brand" />
                            {s.shortName}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
            </ul>

            <ul className="mt-2">
              {[...primaryNav, ...secondaryNav].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-13 items-center justify-between border-b border-ink/10 text-[1.125rem] font-medium"
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    {item.label}
                    <IconArrowRight size={18} className="text-ink-40" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl bg-ink p-5 text-white on-dark">
              <p className="text-[0.9375rem] font-semibold text-tape">Ücretsiz keşif için hemen arayın</p>
              <a href={telHref} data-placement="menu" className="mt-1 block text-2xl font-semibold tabular">
                {site.phone.display}
              </a>
              <p className="mt-1 text-sm text-white/70">{site.hours.label}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <a href={telHref} data-placement="menu" className="btn btn-tape btn-sm">
                  <IconPhone size={18} /> Hemen arayın
                </a>
                <a
                  href={whatsappHref()}
                  data-placement="menu"
                  target="_blank"
                  rel="noopener"
                  className="btn btn-wa btn-sm"
                >
                  <IconWhatsApp size={20} /> WhatsApp
                </a>
              </div>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
