"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { categoriesCatalog, categoryHref, serviceHref, servicesIn } from "@/content/catalog";
import { ServiceIcon } from "@/components/service-icon";
import { IconArrowRight, IconChevronDown, IconInvoice, IconMoon } from "@/components/icons";

/** Masaüstü "Hizmetler" açılır menüsü: üzerine gelince ya da tıklayınca açılır. */
export function ServicesMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  /** Menünün fareyle (hover) açıldığı an: hemen ardından gelen tıklama menüyü kapatmasın */
  const hoverOpenedAt = useRef(0);

  // Sayfa değişince kapat
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        window.clearTimeout(timer.current);
        setOpen(false);
        rootRef.current?.querySelector<HTMLButtonElement>("button[aria-expanded]")?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      hoverOpenedAt.current = Date.now();
      setOpen(true);
    }, 90);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const active = categoriesCatalog.some((c) => pathname?.startsWith(categoryHref(c.slug))) || pathname === "/hizmetler";

  return (
    <div ref={rootRef} onPointerEnter={enter} onPointerLeave={leave} className="static">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          window.clearTimeout(timer.current);
          if (open && Date.now() - hoverOpenedAt.current < 700) return; // fareyle yeni açıldı: açık kalsın
          setOpen((v) => !v);
        }}
        className={`relative inline-flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors hover:bg-ink/5 xl:px-3 xl:text-[0.9875rem] ${
          active ? "text-brand" : "text-ink"
        }`}
      >
        Hizmetler
        <IconChevronDown size={18} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-t border-ink/8 bg-paper shadow-[0_30px_60px_-30px_rgb(15_27_61/0.45)]"
      >
        <div className="container-x grid grid-cols-12 gap-8 py-9">
          {categoriesCatalog.map((cat) => (
            <div key={cat.slug} className="col-span-3">
              <Link
                href={categoryHref(cat.slug)}
                className="group mb-4 flex items-center justify-between border-b-2 border-ink pb-2.5"
              >
                <span className="text-[1.0625rem] font-semibold">{cat.name}</span>
                <IconArrowRight
                  size={18}
                  className="text-ink-60 transition-transform group-hover:translate-x-1 group-hover:text-brand"
                />
              </Link>
              <ul className="space-y-0.5">
                {servicesIn(cat.slug).map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={serviceHref(s)}
                      className="group -mx-2.5 flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-white"
                      aria-current={pathname === serviceHref(s) ? "page" : undefined}
                    >
                      <span className="grid size-9 flex-none place-items-center rounded-md bg-white text-brand shadow-[inset_0_0_0_1px_rgb(15_27_61/0.08)] transition-colors group-hover:bg-brand group-hover:text-white">
                        <ServiceIcon icon={s.icon} size={20} />
                      </span>
                      <span className="leading-tight">
                        <span className="block text-[0.96875rem] font-medium text-ink">{s.shortName}</span>
                        <span className="tabular block text-xs tracking-wide text-ink-40">{s.code}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {cat.slug === "is-yeri-boyama" ? (
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.8125rem] text-ink-60">
                  <span className="inline-flex items-center gap-1.5">
                    <IconMoon size={16} className="text-brand" /> Mesai dışı
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconInvoice size={16} className="text-brand" /> Faturalı
                  </span>
                </p>
              ) : null}
            </div>
          ))}
          <div className="col-span-3">
            <div className="relative h-full overflow-hidden rounded-2xl bg-brand p-6 text-white on-dark">
              <span className="tape">Ölçüyle, sürprizsiz</span>
              <p className="mt-4 text-[1.375rem] leading-tight font-semibold tracking-tight">
                Evinizin fiyatını bir dakikada görün.
              </p>
              <p className="mt-2 text-sm text-white/75">Telefon numaranızı sormadan, anında tahmini fiyat.</p>
              <Link href="/fiyat-hesapla" className="btn btn-tape btn-sm mt-5">
                Fiyat hesapla <IconArrowRight size={18} />
              </Link>
              <span
                aria-hidden="true"
                className="absolute -right-6 bottom-5 h-9 w-28 rounded-l-lg bg-tape/90"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
