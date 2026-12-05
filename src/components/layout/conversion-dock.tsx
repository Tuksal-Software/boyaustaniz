"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { callCta, site, telHref, whatsappHref } from "@/config/site";
import { whatsappMessageForPath } from "@/lib/page-context";
import { track } from "@/lib/track";
import { IconPhone, IconWhatsApp } from "@/components/icons";
import { getDistrictNameFromPath } from "@/content/district-names";

/** Masaüstündeki yüzen ikilinin altına gelince gizlendiği alanlar: formlar, alt bilgi ve sayfanın kendi Ara/WhatsApp düğmeleri */
const DOCK_AVOID = "form, footer, [data-dock-avoid], a[data-placement]";

/**
 * Her sayfada sabit duran Telefon + WhatsApp butonları.
 * Mobilde alt bar, masaüstünde sağ altta yüzen ikili (form ve alt bilgi üstündeyken gizlenir).
 */
export function ConversionDock() {
  const pathname = usePathname() ?? "/";
  const message = whatsappMessageForPath(pathname, getDistrictNameFromPath(pathname));
  const wa = whatsappHref(message);
  const floatRef = useRef<HTMLElement>(null);
  const [covering, setCovering] = useState(false);

  // Yüzen ikili form alanlarını, KVKK onayını ya da sayfadaki aynı düğmeleri kapatmasın:
  // altında böyle bir alan varken gizlenir (o alanlarda Ara/WhatsApp zaten görünür)
  useEffect(() => {
    const dock = floatRef.current;
    if (!dock) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      const r = dock.getBoundingClientRect();
      if (!r.width) return; // mobilde gizli
      const points: [number, number][] = [
        [r.left + 6, r.top + 6],
        [r.right - 6, r.top + 6],
        [r.left + 6, r.bottom - 6],
        [r.left + r.width / 2, r.top + r.height / 2],
      ];
      const hit = points.some(([x, y]) =>
        document.elementsFromPoint(x, y).some((el) => !dock.contains(el) && el.closest(DOCK_AVOID)),
      );
      setCovering(hit);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Sonradan açılan formlar (hesaplayıcının devam formu) ve kapanan menüler için
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
    };
  }, [pathname]);

  // Sitedeki tüm tel: ve WhatsApp bağlantılarına tek dinleyiciyle ölçüm
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const placement = a.getAttribute("data-placement") ?? "inline";
      if (href.startsWith("tel:")) track("phone_click", { placement, page: location.pathname });
      else if (href.includes("wa.me/")) track("whatsapp_click", { placement, page: location.pathname });
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      {/* Mobil: alt sabit bar */}
      <nav
        aria-label="Hızlı iletişim"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-paper/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgb(15_27_61/0.25)] backdrop-blur-sm lg:hidden"
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-2.5">
          <a
            href={telHref}
            data-placement="dock"
            className="btn btn-primary min-h-[3.25rem] gap-2.5 px-3 py-1.5 text-base"
          >
            <IconPhone size={20} className="flex-none" />
            <span className="text-left leading-tight">
              {/* Dar ekranda iki düğme yan yana sığsın diye kısa biçim (diğer yerlerde "Hemen arayın") */}
              <span className="block">Hemen ara</span>
              <span className="block text-[0.75rem] font-medium text-white/85">Ücretsiz keşif</span>
            </span>
            <span className="sr-only">: {site.phone.display}</span>
          </a>
          <a
            href={wa}
            data-placement="dock"
            target="_blank"
            rel="noopener"
            className="btn btn-wa min-h-[3.25rem] gap-2.5 px-3 py-1.5 text-base"
          >
            <IconWhatsApp size={22} className="flex-none" />
            <span className="text-left leading-tight">
              <span className="block">WhatsApp</span>
              <span className="block text-[0.75rem] font-medium text-ink/75">Fotoğraf gönderin</span>
            </span>
            <span className="sr-only"> (yeni sekmede açılır)</span>
          </a>
        </div>
      </nav>

      {/* Masaüstü: sağ altta yüzen ikili */}
      <nav
        ref={floatRef}
        aria-label="Hızlı iletişim"
        data-covering={covering ? "" : undefined}
        className="fixed right-5 bottom-5 z-50 hidden flex-col items-end gap-2.5 transition-[opacity,visibility] duration-200 lg:flex xl:right-7 xl:bottom-7 data-covering:invisible data-covering:opacity-0"
      >
        <a
          href={wa}
          data-placement="dock"
          target="_blank"
          rel="noopener"
          className="group btn btn-wa h-14 rounded-2xl pr-5 pl-4 shadow-float"
          style={{ animation: "pulse-ring 2.4s ease-out 3s 3" }}
        >
          <IconWhatsApp size={26} />
          <span className="text-[1rem]">WhatsApp&apos;tan yazın</span>
          <span className="sr-only"> (yeni sekmede açılır)</span>
        </a>
        <a
          href={telHref}
          data-placement="dock"
          // Beyaz çerçeve: hizmet sayfalarının marka mavisi başlık alanı üstünde de seçilsin
          className="btn btn-primary h-16 gap-2.5 rounded-2xl pr-4 pl-3.5 shadow-float ring-2 ring-white"
        >
          <IconPhone size={22} className="flex-none" />
          <span className="text-left leading-tight">
            <span className="block text-[0.75rem] font-medium text-white/85">{callCta.long}</span>
            <span className="tabular block text-[1.0625rem] font-bold">{site.phone.display}</span>
          </span>
        </a>
      </nav>
    </>
  );
}
