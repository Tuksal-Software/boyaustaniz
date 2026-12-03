"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { IconPin, IconSearch } from "@/components/icons";

export type PlaceItem = { name: string; district: string; href: string; type: "ilce" | "mahalle" };

function norm(s: string) {
  return s.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
}

/** İlçe ve mahalle arama kutusu (İstanbul boyacı sayfası) */
export function PlaceSearch({ items }: { items: PlaceItem[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);
  const results = useMemo(() => {
    const t = norm(q.trim());
    if (t.length < 2) return null;
    const starts: PlaceItem[] = [];
    const contains: PlaceItem[] = [];
    for (const it of items) {
      const n = norm(it.name);
      if (n.startsWith(t)) starts.push(it);
      else if (n.includes(t) || norm(it.district).startsWith(t)) contains.push(it);
    }
    const sort = (a: PlaceItem, b: PlaceItem) => (a.type === b.type ? a.name.localeCompare(b.name, "tr") : a.type === "ilce" ? -1 : 1);
    return [...starts.sort(sort), ...contains.sort(sort)].slice(0, 24);
  }, [items, q]);

  return (
    <div className="relative max-w-2xl">
      <label htmlFor="yer-ara" className="text-[1.0625rem] font-semibold">
        Mahallenizi ya da ilçenizi yazın
      </label>
      <div className="relative mt-3">
        <IconSearch size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-40" />
        <input
          id="yer-ara"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Örn. Caferağa, Bahçelievler, Ataköy"
          autoComplete="off"
          aria-controls="yer-sonuc"
          className="h-14 w-full rounded-xl bg-white pr-4 pl-12 text-[1.0625rem] shadow-[inset_0_0_0_1.5px_var(--color-line),0_12px_30px_-20px_rgb(15_27_61/0.4)] outline-none placeholder:text-ink-40 focus:shadow-[inset_0_0_0_2px_var(--color-brand)]"
        />
      </div>
      <div id="yer-sonuc" aria-live="polite">
        {results ? (
          results.length ? (
            <ul className="mt-3 grid gap-1 rounded-xl bg-white p-2 shadow-card sm:grid-cols-2">
              {results.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-paper">
                    <IconPin size={18} className="flex-none text-brand" />
                    <span>
                      <span className="block leading-tight font-semibold">{r.name}</span>
                      <span className="block text-[0.8125rem] text-ink-60">{r.type === "ilce" ? "İlçe" : `${r.district} · mahalle`}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-xl bg-white p-4 text-ink-80 shadow-card">
              Bulamadık. Yine de geliyoruz: adresinizi WhatsApp&apos;tan yazmanız yeterli.
            </p>
          )
        ) : null}
      </div>
    </div>
  );
}
