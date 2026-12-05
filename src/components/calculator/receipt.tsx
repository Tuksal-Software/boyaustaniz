"use client";

import { useState } from "react";
import { formatTL, type Estimate } from "@/lib/pricing";
import { CurrentMonth } from "@/components/ui/current-month";
import { IconArrowRight, IconCheck, IconWhatsApp } from "@/components/icons";

/**
 * Fiş görünümlü canlı fiyat paneli.
 */
export function Receipt({
  est,
  title,
  onLock,
  whatsappUrl,
  shareUrl,
  onWhatsapp,
}: {
  est: Estimate;
  title: string;
  onLock: () => void;
  whatsappUrl: string;
  shareUrl: string;
  onWhatsapp?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Bağlantıyı kopyalayın:", shareUrl);
    }
  }

  return (
    <div className="drop-shadow-[0_22px_28px_rgb(15_27_61/0.22)]">
    <div className="receipt relative rounded-t-2xl bg-white pb-8 text-ink">
      <div className="px-6 pt-6 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-ink-60 uppercase">Tahmini fiyat</p>
          <p className="text-[0.6875rem] font-medium text-ink-40">
            <CurrentMonth />
          </p>
        </div>
        <p className="mt-1 text-[0.9375rem] leading-snug font-medium text-ink-80">{title}</p>

        <p aria-live="polite" aria-atomic="true" className="mt-4">
          <span className="sr-only">Tahmini fiyat aralığı: </span>
          <span key={`${est.low}-${est.high}`} className="tabular block animate-[rise_0.35s_var(--ease-roll)] text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] leading-none font-bold tracking-tight">
            {formatTL(est.low).replace(" TL", "")} – {formatTL(est.high)}
          </span>
        </p>

        <div className="ruler mt-5 h-3 text-ink/20" aria-hidden="true" />

        <ul className="mt-3 space-y-2 text-[0.9375rem]">
          {est.lines.map((l) => (
            <li key={l.key} className="flex items-baseline gap-2">
              <span className="text-ink-80">{l.label}</span>
              <span aria-hidden="true" className="flex-1 border-b border-dotted border-ink/25" />
              <span className="tabular font-medium">{formatTL(l.amount)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-paper p-4 text-sm">
          {est.facts.map((f) => (
            <div key={f.label} className={f.label === "Boya" ? "col-span-2" : undefined}>
              <dt className="text-ink-60">{f.label}</dt>
              <dd className="tabular font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>

        {est.notes.length ? (
          <ul className="mt-3 space-y-1 text-[0.8125rem] text-ink-60">
            {est.notes.map((n) => (
              <li key={n}>· {n}</li>
            ))}
          </ul>
        ) : null}

        <p className="mt-4 flex gap-2.5 rounded-xl bg-brand-50 p-3.5 text-[0.875rem] leading-snug text-ink-80">
          <IconCheck size={18} className="mt-0.5 flex-none text-brand" />
          <span>
            Bu fiyat bir <strong className="text-ink">tahmindir</strong>. Kesin fiyatı ücretsiz keşifte yerinde ölçüp{" "}
            <strong className="text-ink">yazılı olarak</strong> veririz; anlaştığımız fiyat sonradan değişmez.
          </span>
        </p>

        <div className="mt-5 grid gap-2.5">
          <button type="button" onClick={onLock} className="btn btn-primary w-full">
            Kesin fiyat için ücretsiz keşif <IconArrowRight size={20} />
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener"
            data-placement="calculator"
            onClick={onWhatsapp}
            className="btn btn-wa w-full"
          >
            <IconWhatsApp size={20} /> Tahmini WhatsApp&apos;tan gönder
          </a>
          <button
            type="button"
            onClick={copy}
            className="mx-auto mt-1 inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-medium text-brand underline underline-offset-4"
          >
            {copied ? "Bağlantı kopyalandı" : "Bu hesabın bağlantısını kopyala"}
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
