"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { PaletteSetId, PaletteSummary } from "@/content/colors-summary";
import { RoomScene } from "@/components/illustrations/room-scene";
import { IconCamera, IconCheck, IconClose, IconSearch, IconWhatsApp } from "@/components/icons";
import { slugify } from "@/lib/slug";
import { textOn } from "@/lib/color";
import { whatsappHref } from "@/config/site";
import { track } from "@/lib/track";
import { loadPalette, normalizeSearch, type Color, type PaletteData } from "@/lib/palette";

type Picked = { name: string; hex: string; family: string };

/** Seçilen rengi "Odanızda deneyin" aracına taşıyan bağlantı */
function tryHref(set: PaletteSetId, c: Picked) {
  const p = new URLSearchParams({ set, hex: c.hex, ad: c.name, aile: c.family });
  return `/renk-dene?${p.toString()}`;
}

const load = loadPalette;
const norm = normalizeSearch;

export function ColorCatalog({ summaries }: { summaries: PaletteSummary[] }) {
  const [setId, setSetId] = useState<PaletteSetId>("filli-ic");
  const [family, setFamily] = useState<string>(summaries[0].families[0].name);
  const [loaded, setLoaded] = useState<{ id: PaletteSetId; data?: PaletteData; error?: boolean } | null>(null);
  const data = loaded?.id === setId ? (loaded.data ?? null) : null;
  const error = loaded?.id === setId && !!loaded.error;
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const summary = summaries.find((s) => s.id === setId)!;

  // Adres çubuğundaki #filli-ic-mavi gibi bağlantıları uygula
  useEffect(() => {
    const apply = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (!h) return;
      const s = summaries.find((x) => h === x.id || h.startsWith(`${x.id}-`));
      if (!s) return;
      setSetId(s.id);
      const fam = s.families.find((f) => h === `${s.id}-${slugify(f.name)}`);
      setFamily(fam ? fam.name : s.families[0].name);
      setPicked(null);
      if (fam) requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "start" }));
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [summaries]);

  useEffect(() => {
    let alive = true;
    load(setId)
      .then((d) => alive && setLoaded({ id: setId, data: d }))
      .catch(() => alive && setLoaded({ id: setId, error: true }));
    return () => {
      alive = false;
    };
  }, [setId]);

  const syncHash = useCallback((id: PaletteSetId, fam?: string) => {
    const hash = fam ? `#${id}-${slugify(fam)}` : `#${id}`;
    window.history.replaceState(window.history.state, "", hash);
  }, []);

  const chooseSet = (id: PaletteSetId) => {
    const s = summaries.find((x) => x.id === id)!;
    setSetId(id);
    setFamily(s.families[0].name);
    setPicked(null);
    setQuery("");
    syncHash(id);
  };

  const chooseFamily = (name: string) => {
    setFamily(name);
    setQuery("");
    syncHash(setId, name);
  };

  const results = useMemo(() => {
    if (!data) return null;
    const term = norm(q.trim().replace(/^#/, ""));
    if (term.length >= 2) {
      const out: Picked[] = [];
      for (const f of data.families)
        for (const [name, hex] of f.colors)
          if (norm(name).includes(term) || hex.toLowerCase().startsWith(term)) out.push({ name, hex, family: f.name });
      return { mode: "search" as const, items: out.slice(0, 160), total: out.length };
    }
    const fam = data.families.find((f) => f.name === family) ?? data.families[0];
    return { mode: "family" as const, items: fam.colors.map(([name, hex]) => ({ name, hex, family: fam.name })), total: fam.colors.length };
  }, [data, family, q]);

  const pick = (c: Picked) => {
    setPicked(c);
    setCopied(false);
  };

  const waText = picked
    ? `Merhaba, ${summary.brand} ${summary.scope.toLocaleLowerCase("tr-TR")} kartelasından "${picked.name}" (#${picked.hex}) rengini beğendim. Bu renkle boya için fiyat almak istiyorum.`
    : "";

  const similar = useMemo(() => {
    if (!picked || !data) return [];
    const fam = data.families.find((f) => f.name === picked.family);
    if (!fam) return [];
    const i = fam.colors.findIndex(([, h]) => h === picked.hex);
    return fam.colors.slice(Math.max(0, i - 4), i + 5).filter(([, h]) => h !== picked.hex).slice(0, 8);
  }, [picked, data]);

  const copy = async () => {
    if (!picked) return;
    try {
      await navigator.clipboard.writeText(`${picked.name} #${picked.hex}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const brands = Array.from(new Set(summaries.map((s) => s.brand)));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-8">
        {/* Kartela seçimi */}
        <div role="tablist" aria-label="Kartela" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[2fr_2fr_1fr]">
          {brands.map((brand) => {
            const scopes = summaries.filter((s) => s.brand === brand).length;
            return (
            <div key={brand} className={`rounded-2xl bg-white p-1.5 shadow-card ${scopes === 1 ? "sm:col-span-2 xl:col-span-1" : ""}`}>
              <p className="px-2.5 pt-1.5 pb-1 text-[0.6875rem] font-semibold tracking-[0.16em] text-ink-40 uppercase">{brand}</p>
              <div className={`grid gap-1.5 ${scopes === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                {summaries
                  .filter((s) => s.brand === brand)
                  .map((s) => {
                    const on = s.id === setId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        aria-controls="kartela-panel"
                        onClick={() => chooseSet(s.id)}
                        className={`flex min-h-12 flex-col items-start justify-center rounded-xl px-3 py-2 text-left transition-colors ${
                          on ? "bg-ink text-white" : "hover:bg-paper"
                        }`}
                      >
                        <span className="text-[0.9375rem] font-semibold">{s.scope}</span>
                        <span className={`tabular text-[0.75rem] ${on ? "text-white/70" : "text-ink-60"}`}>{s.total.toLocaleString("tr-TR")} renk</span>
                      </button>
                    );
                  })}
              </div>
            </div>
            );
          })}
        </div>

        <div ref={panelRef} id="kartela-panel" role="tabpanel" aria-label={`${summary.brand} ${summary.scope}`} className="mt-8 scroll-mt-[calc(var(--header-h)+1rem)]">
          {/* Ana renkler */}
          <h2 className="text-[1.0625rem] font-semibold">Ana renk seçin</h2>
          <ul className="no-scrollbar -mx-[clamp(1.125rem,4vw,2.5rem)] mt-3 flex gap-2 overflow-x-auto px-[clamp(1.125rem,4vw,2.5rem)] pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {summary.families.map((f) => {
              const on = !query && f.name === family;
              return (
                <li key={f.name} className="flex-none">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => chooseFamily(f.name)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl py-1.5 pr-3 pl-1.5 text-[0.9375rem] font-semibold transition-[background-color,box-shadow] ${
                      on ? "bg-ink text-white" : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
                    }`}
                  >
                    <span aria-hidden="true" className="flex h-8 w-8 overflow-hidden rounded-lg">
                      {f.samples.slice(1, 5).map((h) => (
                        <span key={h} className="flex-1" style={{ background: `#${h}` }} />
                      ))}
                    </span>
                    {f.name}
                    <span className={`tabular text-[0.75rem] font-medium ${on ? "text-white/60" : "text-ink-40"}`}>{f.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Arama */}
          <div className="relative mt-5">
            <label htmlFor="renk-ara" className="sr-only">
              Renk adı ya da kodu ara
            </label>
            <IconSearch size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-40" />
            <input
              id="renk-ara"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`${summary.total.toLocaleString("tr-TR")} renk içinde ara: ad ya da kod`}
              className="h-12 w-full rounded-xl bg-white pr-4 pl-12 text-[1rem] shadow-[inset_0_0_0_1.5px_var(--color-line)] outline-none placeholder:text-ink-40 focus:shadow-[inset_0_0_0_2px_var(--color-brand)]"
              autoComplete="off"
            />
          </div>

          {/* Tonlar */}
          <div className="mt-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[1.0625rem] font-semibold" aria-live="polite">
                {results?.mode === "search"
                  ? `“${q.trim()}” için ${results.total} renk`
                  : `${family} tonları`}
              </h2>
              {results?.mode === "family" ? <p className="tabular text-sm text-ink-60">{results.total} ton</p> : null}
            </div>

            {error ? (
              <p className="mt-6 rounded-xl bg-white p-5 text-ink-80">
                Kartela yüklenemedi. Sayfayı yenileyin ya da renk kodunu bize WhatsApp&apos;tan yazın.
              </p>
            ) : !results ? (
              <ul aria-hidden="true" className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
                {Array.from({ length: 15 }, (_, i) => (
                  <li key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-paper-2" />
                ))}
              </ul>
            ) : results.items.length === 0 ? (
              <p className="mt-6 rounded-xl bg-white p-5 text-ink-80">
                Bu aramayla eşleşen renk yok. Başka bir ad ya da kod deneyin.
              </p>
            ) : (
              <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
                {results.items.map((c) => {
                  const on = picked?.hex === c.hex && picked.name === c.name;
                  const fg = textOn(`#${c.hex}`);
                  return (
                    <li key={`${c.family}-${c.name}-${c.hex}`}>
                      <button
                        type="button"
                        onClick={() => pick(c)}
                        aria-pressed={on}
                        className={`group flex w-full flex-col overflow-hidden rounded-xl bg-white text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 ${
                          on ? "shadow-[0_0_0_2.5px_var(--color-ink),0_12px_24px_-12px_rgb(15_27_61/0.5)]" : "shadow-card"
                        }`}
                      >
                        <span className="relative block aspect-[4/3] w-full" style={{ background: `#${c.hex}` }}>
                          {on ? (
                            <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full" style={{ background: fg, color: `#${c.hex}` }}>
                              <IconCheck size={16} />
                            </span>
                          ) : null}
                        </span>
                        <span className="block px-2.5 py-2">
                          <span className="block truncate text-[0.8125rem] leading-tight font-semibold">{c.name}</span>
                          <span className="tabular mt-0.5 block text-[0.6875rem] text-ink-60 uppercase">#{c.hex}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {results?.mode === "search" && results.total > results.items.length ? (
              <p className="mt-4 text-sm text-ink-60">İlk {results.items.length} sonuç gösteriliyor; aramayı daraltın.</p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Seçilen renk */}
      <aside aria-label="Seçilen renk" className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
          <Detail
            picked={picked}
            summary={summary}
            waText={waText}
            similar={similar}
            onPick={(name, hex) => pick({ name, hex, family: picked!.family })}
            onCopy={copy}
            copied={copied}
          />
        </div>
      </aside>

      {/* Mobil alt panel */}
      {picked ? (
        <div className="fixed inset-x-0 bottom-[var(--dock-h)] z-30 border-t border-ink/10 bg-white px-4 py-3 shadow-[0_-12px_30px_-18px_rgb(15_27_61/0.5)] lg:hidden">
          {preview ? (
            <RoomScene
              wall={`#${picked.hex}`}
              animated={false}
              labels={false}
              className="mx-auto mb-3 max-w-sm rounded-xl"
              title={`${picked.name} rengiyle boyanmış oda önizlemesi`}
            />
          ) : null}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPreview((v) => !v)}
              aria-expanded={preview}
              aria-label={preview ? "Oda önizlemesini gizle" : "Rengi odada gör"}
              className="relative size-12 flex-none overflow-hidden rounded-lg shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)]"
              style={{ background: `#${picked.hex}` }}
            >
              <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-0.5 text-center text-[0.5625rem] font-semibold text-white">{preview ? "Gizle" : "Odada"}</span>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{picked.name}</p>
              <p className="tabular text-[0.8125rem] text-ink-60 uppercase">
                #{picked.hex} · {summary.brand}
              </p>
            </div>
            <Link
              href={tryHref(setId, picked)}
              className="grid size-10 flex-none place-items-center rounded-lg bg-paper text-ink hover:bg-paper-2"
              aria-label="Bu rengi kendi odamın fotoğrafında dene"
              title="Odanızda deneyin"
            >
              <IconCamera size={20} />
            </Link>
            <a
              href={whatsappHref(waText)}
              target="_blank"
              rel="noopener"
              onClick={() => track("color_whatsapp", { color: picked.name, hex: picked.hex, palette: setId })}
              className="btn btn-wa btn-sm px-3"
              data-placement="color-sheet"
            >
              <IconWhatsApp size={18} /> Gönder
            </a>
            <button type="button" onClick={() => { setPicked(null); setPreview(false); }} aria-label="Seçimi kapat" className="grid size-10 flex-none place-items-center rounded-lg text-ink-60 hover:bg-paper">
              <IconClose size={20} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Detail({
  picked,
  summary,
  waText,
  similar,
  onPick,
  onCopy,
  copied,
}: {
  picked: Picked | null;
  summary: PaletteSummary;
  waText: string;
  similar: Color[];
  onPick: (name: string, hex: string) => void;
  onCopy: () => void;
  copied: boolean;
}) {
  const wall = picked ? `#${picked.hex}` : "#EFE4CF";
  return (
    <div className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_30px_60px_-30px_rgb(15_27_61/0.45)]">
      <RoomScene wall={wall} animated={false} labels={false} className="rounded-none" title={picked ? `${picked.name} rengiyle boyanmış oda önizlemesi` : "Oda önizlemesi"} />
      <div className="p-5">
        {picked ? (
          <>
            <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-ink-40 uppercase">
              {summary.brand} · {summary.scope} · {picked.family}
            </p>
            <p className="mt-1.5 text-[1.5rem] leading-tight font-semibold tracking-tight">{picked.name}</p>
            <button type="button" onClick={onCopy} className="tabular mt-1 text-[0.875rem] text-ink-60 uppercase underline-offset-2 hover:underline">
              #{picked.hex} {copied ? "· kopyalandı" : "· kopyala"}
            </button>
            <a
              href={whatsappHref(waText)}
              target="_blank"
              rel="noopener"
              onClick={() => track("color_whatsapp", { color: picked.name, hex: picked.hex, palette: summary.id })}
              className="btn btn-wa mt-5 w-full"
              data-placement="color-panel"
            >
              <IconWhatsApp size={20} /> Bu rengi WhatsApp&apos;tan gönder
            </a>
            <Link href={tryHref(summary.id, picked)} className="btn btn-ghost mt-2 w-full">
              <IconCamera size={20} /> Kendi odanızda deneyin
            </Link>
            {similar.length ? (
              <div className="mt-6">
                <p className="text-sm font-semibold">Yakın tonlar</p>
                <ul className="mt-2.5 grid grid-cols-8 gap-1.5">
                  {similar.map(([name, hex]) => (
                    <li key={`${name}-${hex}`}>
                      <button
                        type="button"
                        onClick={() => onPick(name, hex)}
                        title={name}
                        aria-label={`${name} #${hex}`}
                        className="block aspect-square w-full rounded-md shadow-[inset_0_0_0_1px_rgb(15_27_61/0.12)] transition-transform hover:scale-110"
                        style={{ background: `#${hex}` }}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-[1.125rem] font-semibold">Bir renge dokunun</p>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-60">
              Seçtiğiniz renk odada nasıl durur, burada görün. Beğendiğinizi tek dokunuşla WhatsApp&apos;tan bize gönderin.
            </p>
          </>
        )}
        <p className="mt-5 border-t border-ink/10 pt-4 text-[0.8125rem] leading-snug text-ink-60">
          Ekrandaki renkler cihazınıza göre farklı görünebilir. Son kararı keşifte, kartelayı birlikte açarak verelim.
        </p>
      </div>
    </div>
  );
}
