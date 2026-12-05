"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCatalogService, type ServiceSlug } from "@/content/catalog";
import { estimate, formatTL, homePresets, type JobInput } from "@/lib/pricing";
import { decodeState, encodeState, inputForService } from "@/lib/calculator-state";
import { track } from "@/lib/track";
import { IconArrowRight } from "@/components/icons";
import { BrandField, ScheduleField, SizeFields } from "./job-fields";
import { Toggle } from "./controls";

/**
 * Kısa tahmin kartı — ana sayfa ve hizmet sayfası ilk ekranları için.
 * Ayrıntılı hesaplayıcıya durumu URL ile taşır.
 */
export function QuickEstimate({
  service = "daire-boyama",
  district,
  className = "",
  readUrl = false,
}: {
  service?: ServiceSlug;
  /** İlçe slug'ı: ayrıntılı hesaplayıcıya taşınır */
  district?: string;
  className?: string;
  /** Adresteki bu hizmete ait seçimleri oku (hizmet sayfası, ör. ?furnished=0) */
  readUrl?: boolean;
}) {
  const [input, setInput] = useState<JobInput>(() => inputForService(service));

  useEffect(() => {
    if (!readUrl) return;
    const s = decodeState(new URLSearchParams(window.location.search), service);
    // Adres çubuğu dış bir kaynaktır; yalnızca ilk yüklemede okunur (sayfadaki hesaplayıcıyla aynı başlangıç)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s.service === service && s.input) setInput(s.input);
  }, [readUrl, service]);
  const [touched, setTouched] = useState(false);
  const est = useMemo(() => estimate(input), [input]);
  const svc = getCatalogService(service)!;
  const update = (patch: Partial<JobInput>) => {
    if (!touched) {
      setTouched(true);
      track("calculator_start", { service, placement: "quick" });
    }
    setInput((prev) => ({ ...prev, ...patch }) as JobInput);
  };
  const href = `/fiyat-hesapla?${encodeState(service, input, district)}`;

  return (
    <div className={`rounded-[1.25rem] bg-white p-5 text-ink shadow-[0_30px_60px_-30px_rgb(15_27_61/0.55)] sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-ink-60 uppercase">Hızlı fiyat</p>
        <p className="text-[0.75rem] font-medium text-ink-40">{svc.shortName}</p>
      </div>

      <div className="mt-4 space-y-2.5">
        {input.kind === "daire" ? (
          <>
            <p className="text-[0.9375rem] font-semibold">Daireniz kaç oda?</p>
            <div role="group" aria-label="Oda sayısı" className="grid grid-cols-5 gap-1.5">
              {homePresets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={input.area === p.area}
                  onClick={() => update({ area: p.area })}
                  className="min-h-12 rounded-xl bg-paper text-[0.9875rem] font-semibold text-ink transition-colors hover:bg-paper-2 aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <Toggle
              label="Daire eşyalı"
              hint={input.furnished ? "Açık: eşyalı (örtme ve maskeleme dahil)" : "Kapalı: boş daire"}
              checked={input.furnished}
              onChange={(furnished) => update({ furnished })}
            />
          </>
        ) : (
          <SizeFields input={input} update={update} />
        )}
        {input.kind === "isyeri" ? <ScheduleField value={input.schedule} onChange={(schedule) => update({ schedule })} /> : null}
        <BrandField compact value={input.brand} onChange={(brand) => update({ brand })} />
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-dashed border-line pt-4">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-xs text-ink-60">Tahmini · malzeme dahil</p>
          <p key={est.mid} className="tabular animate-[rise_0.3s_var(--ease-roll)] text-[1.625rem] leading-tight font-bold tracking-tight">
            {formatTL(est.low).replace(" TL", "")} – {formatTL(est.high)}
          </p>
        </div>
      </div>
      <Link href={href} className="btn btn-primary mt-4 w-full">
        Detaylı hesapla <IconArrowRight size={20} />
      </Link>
      <p className="mt-2.5 text-center text-[0.8125rem] text-ink-60">Telefon numaranızı sormadan, anında.</p>
    </div>
  );
}
