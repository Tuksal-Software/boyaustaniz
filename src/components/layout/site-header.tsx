import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { IconPhone } from "@/components/icons";
import { site, telHref } from "@/config/site";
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
              className="inline-flex h-11 items-center gap-2 rounded-lg px-2.5 font-semibold text-ink transition-colors hover:text-brand"
              aria-label={`Telefon: ${site.phone.display}`}
            >
              <span className="grid size-8 place-items-center rounded-full bg-tape">
                <IconPhone size={17} />
              </span>
              <span className="tabular hidden xl:inline">{site.phone.display}</span>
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
