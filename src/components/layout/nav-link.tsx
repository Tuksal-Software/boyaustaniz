"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname?.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex h-11 items-center rounded-lg px-2.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors hover:bg-ink/5 xl:px-3 xl:text-[0.9875rem] ${
        active ? "text-brand" : "text-ink"
      }`}
    >
      {children}
      {active ? (
        <span aria-hidden="true" className="absolute inset-x-3 -bottom-[0.9rem] h-1 rounded-full bg-tape" />
      ) : null}
    </Link>
  );
}
