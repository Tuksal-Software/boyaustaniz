"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { PaletteSetId, PaletteSummary } from "@/content/colors-summary";
import { IconCheck, IconSearch } from "@/components/icons";
import { loadPalette, searchPalette, type PaletteData, type PickedColor } from "@/lib/palette";
import { textOn } from "@/lib/color";

/** "Filli İç", "Permolit Dış", "RAL Klasik" */
export function shortSetLabel(s: Pick<PaletteSummary, "brand" | "scope">) {
  const brand = s.brand === "Filli Boya" ? "Filli" : s.brand;
  const scope = s.scope === "İç cephe" ? "İç" : s.scope === "Dış cephe" ? "Dış" : s.scope;
  return `${brand} ${scope}`;
}

type Props = {
  summaries: PaletteSummary[];
  value: PickedColor | null;
  onPick: (c: PickedColor) => void;
  /** Başlangıçta açık kartela */
  initialSet?: PaletteSetId;
  /** Renk seçili değilken başlangıçta açık ana renk (kartelada varsa) */
  initialFamily?: string;
  idPrefix?: string;
};

/** Görselleştirici için sıkı kartela: kartela seçimi, ana renk, arama ve ton ızgarası. */
export function ColorPicker({ summaries, value, onPick, initialSet, initialFamily, idPrefix = "cp" }: Props) {
  const [setId, setSetId] = useState<PaletteSetId>(initialSet ?? value?.set ?? summaries[0].id);
  const summary = summaries.find((s) => s.id === setId) ?? summaries[0];
  const [family, setFamily] = useState<string>(() =>
    value && value.set === setId
      ? value.family
      : (summary.families.find((f) => f.name === initialFamily) ?? summary.families[0]).name,
  );
  const [loaded, setLoaded] = useState<{ id: PaletteSetId; data?: PaletteData; error?: boolean } | null>(null);
  const data = loaded?.id === setId ? (loaded.data ?? null) : null;
  const error = loaded?.id === setId && !!loaded.error;
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);

  // Dışarıdan farklı bir kartelanın rengi verilirse o kartelaya, ilk kez renk gelirse (adres çubuğu)
  // o rengin ana rengine geç (render sırasında senkronizasyon)
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (value && value.set !== setId) {
      setSetId(value.set);
      setFamily(value.family);
    } else if (value && !prevValue && value.family) {
      setFamily(value.family);
    }
  }

  useEffect(() => {
    let alive = true;
    loadPalette(setId)
      .then((d) => alive && setLoaded({ id: setId, data: d }))
      .catch(() => alive && setLoaded({ id: setId, error: true }));
    return () => {
      alive = false;
    };
  }, [setId]);

  const items = useMemo(() => {
    if (!data) return null;
    if (q.trim().length >= 2) return { search: true, ...searchPalette(data, q, 120) };
    const fam = data.families.find((f) => f.name === family) ?? data.families[0];
    return {
      search: false,
      items: fam.colors.map(([name, hex]) => ({ name, hex, family: fam.name, set: data.id })),
      total: fam.colors.length,
    };
  }, [data, family, q]);

  // Liste değişince seçili rengi (varsa) listenin içinde görünür yap; sayfa kaydırılmaz
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const on = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list || !on) return;
    // Liste "relative" olduğundan offsetTop doğrudan listeye göredir
    const top = on.offsetTop;
    if (top < list.scrollTop || top + on.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, top - list.clientHeight / 2);
  }, [items]);

  const chooseSet = (id: PaletteSetId) => {
    const s = summaries.find((x) => x.id === id)!;
    setSetId(id);
    setFamily(s.families[0].name);
    setQuery("");
  };

  return (
    <div>
      <p id={`${idPrefix}-set-label`} className="text-[0.8125rem] font-semibold text-ink-60">
        Kartela
      </p>
      <div role="group" aria-labelledby={`${idPrefix}-set-label`} className="mt-1.5 flex flex-wrap gap-1.5">
        {summaries.map((s) => {
          const on = s.id === setId;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => chooseSet(s.id)}
              className={`min-h-10 rounded-lg px-3 text-[0.875rem] font-semibold transition-colors ${
                on ? "bg-ink text-white" : "bg-paper text-ink hover:bg-paper-2"
              }`}
            >
              {shortSetLabel(s)}
            </button>
          );
        })}
      </div>

      <p id={`${idPrefix}-fam-label`} className="mt-3 text-[0.8125rem] font-semibold text-ink-60">
        Ana renk
      </p>
      <div role="group" aria-labelledby={`${idPrefix}-fam-label`} className="mt-1.5 flex flex-wrap gap-1.5">
        {summary.families.map((f) => {
          const on = !query && f.name === family;
          return (
            <button
              key={f.name}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setFamily(f.name);
                setQuery("");
              }}
              className={`flex min-h-10 items-center gap-1.5 rounded-lg py-1 pr-2.5 pl-1 text-[0.8125rem] font-semibold transition-colors ${
                on ? "bg-ink text-white" : "bg-paper text-ink hover:bg-paper-2"
              }`}
            >
              <span aria-hidden="true" className="size-6 rounded-md shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]" style={{ background: `#${f.key}` }} />
              {f.name}
            </button>
          );
        })}
      </div>

      <div className="relative mt-3">
        <label htmlFor={`${idPrefix}-search`} className="sr-only">
          Renk adı ya da kodu ara
        </label>
        <IconSearch size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-40" />
        <input
          id={`${idPrefix}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={setId === "ral-klasik" ? "RAL kodu ya da ad: 9010, krem…" : "Renk adı ya da kodu ara"}
          autoComplete="off"
          className="h-11 w-full rounded-xl bg-white pr-3 pl-10 text-[0.9375rem] shadow-[inset_0_0_0_1.5px_var(--color-line)] outline-none placeholder:text-ink-40 focus:shadow-[inset_0_0_0_2px_var(--color-brand)]"
        />
      </div>

      <div className="mt-3">
        {error ? (
          <p className="rounded-xl bg-paper p-4 text-[0.9375rem] text-ink-80">Kartela yüklenemedi. Sayfayı yenileyip tekrar deneyin.</p>
        ) : !items ? (
          <div aria-hidden="true" className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 21 }, (_, i) => (
              <span key={i} className="aspect-square animate-pulse rounded-md bg-paper-2" />
            ))}
          </div>
        ) : items.items.length === 0 ? (
          <p className="rounded-xl bg-paper p-4 text-[0.9375rem] text-ink-80">Bu aramayla eşleşen renk yok.</p>
        ) : (
          <>
            <p className="sr-only" aria-live="polite">
              {items.search ? `${items.total} renk bulundu` : `${family}: ${items.total} ton`}
            </p>
            <ul ref={listRef} className="relative grid max-h-[15.5rem] grid-cols-7 gap-1.5 overflow-y-auto overscroll-contain p-1 sm:grid-cols-9 lg:grid-cols-7">
              {items.items.map((c) => {
                const on = value?.hex === c.hex && value.name === c.name;
                return (
                  <li key={`${c.family}-${c.name}-${c.hex}`}>
                    <button
                      type="button"
                      onClick={() => onPick(c)}
                      aria-pressed={on}
                      aria-label={`${c.name}, #${c.hex}`}
                      title={`${c.name} · #${c.hex}`}
                      className={`relative grid aspect-square w-full place-items-center rounded-md transition-transform hover:scale-105 ${
                        on ? "shadow-[0_0_0_2px_#fff,0_0_0_4px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]"
                      }`}
                      style={{ background: `#${c.hex}`, color: textOn(`#${c.hex}`) }}
                    >
                      {on ? <IconCheck size={16} /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {items.search && items.total > items.items.length ? (
              <p className="mt-2 text-[0.8125rem] text-ink-60">İlk {items.items.length} sonuç gösteriliyor.</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
