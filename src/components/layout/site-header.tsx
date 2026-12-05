import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { IconPhone } from "@/components/icons";
import { callCta, site, telHref } from "@/config/site";
import { primaryNav } from "./nav-data";
import { ServicesMenu } from "./services-menu";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 border-b border-transparent bg-paper" style={{ viewTransitionName: "site-header" }}>
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        İçeriğe geç
      </a>
      <div className="relative">
        <div className="container-x flex h-(--header-h) items-center justify-between gap-6">
          <Logo priority height={30} className="flex-none" />

          <nav aria-label="Ana menü" className="hidden items-center gap-0.5 lg:flex">
            <ServicesMenu />
            {primaryNav.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={telHref}
              data-placement="header"
              className="group inline-flex h-12 items-center gap-2.5 rounded-xl px-1.5 text-ink transition-colors hover:bg-tape-100 min-[1140px]:pr-3"
            >
              <span className="grid size-9 flex-none place-items-center rounded-full bg-tape transition-transform group-hover:scale-105">
                <IconPhone size={18} />
              </span>
              {/* Dar masaüstünde menü sığsın diye yalnızca simge; çağrı + numara 1140 px'ten itibaren görünür */}
              <span className="sr-only text-left leading-tight min-[1140px]:not-sr-only min-[1140px]:block">
                <span className="block text-[0.8125rem] font-semibold text-brand">{callCta.short}</span>
                <span className="tabular block text-[0.9375rem] font-bold">{site.phone.display}</span>
              </span>
            </a>
            <Link href="/ucretsiz-kesif" className="btn btn-primary btn-sm">
              Ücretsiz keşif
            </Link>
          </div>

          <div className="lg:hidden">
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
