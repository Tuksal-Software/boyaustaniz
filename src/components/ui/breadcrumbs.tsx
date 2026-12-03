import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, type Crumb } from "@/lib/jsonld";

export function Breadcrumbs({ items, dark }: { items: Crumb[]; dark?: boolean }) {
  const all = [{ name: "Ana sayfa", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Konum" className="text-[0.8125rem]">
        <ol className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${dark ? "text-white/80" : "text-ink-60"}`}>
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={c.href} className="inline-flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className={dark ? "text-white" : "text-ink"}>
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className="underline-offset-2 hover:underline">
                      {c.name}
                    </Link>
                    <span aria-hidden="true">/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
