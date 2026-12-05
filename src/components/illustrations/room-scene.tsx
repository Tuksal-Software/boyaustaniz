import type { CSSProperties } from "react";

/**
 * Boyanan oda sahnesi: pencere çevresi maskeleme bandıyla kapatılmış,
 * koltuk hışır örtüyle sarılmış, zemin koruma örtüsüyle serilmiş.
 * `tall`: tavana kadar uzanan dikey kompozisyon (avize naylonla sarılı).
 * Duvar rengi `wall` ile değiştirilebilir (renk kartelasında önizleme).
 */
export function RoomScene({
  wall = "#EFE4CF",
  animated = true,
  labels = true,
  tall = false,
  className = "",
  title = "Boyanan oda: eşyalar örtülü, kenarlar maskeli",
}: {
  wall?: string;
  animated?: boolean;
  labels?: boolean;
  tall?: boolean;
  className?: string;
  title?: string;
}) {
  const off = tall ? 300 : 0;
  const H = 480 + off;
  const style = { "--wall": wall } as CSSProperties;
  const pct = (y: number) => `${((y + off) / H) * 100}%`;
  const wallFill = { fill: "var(--wall)", transition: "fill .5s" } as const;

  return (
    <figure className={`relative isolate overflow-hidden rounded-[1.25rem] ${className}`} style={style}>
      <svg viewBox={`0 0 600 ${H}`} role="img" aria-label={title} className="block h-auto w-full">
        <defs>
          <pattern id="rs-stain" width="60" height="60" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="18" r="9" fill="#bdb4a3" opacity=".35" />
            <circle cx="44" cy="46" r="6" fill="#bdb4a3" opacity=".25" />
          </pattern>
        </defs>

        {/* Duvar: eski (sağ) ve yeni boya (sol + rulo şeridi) */}
        <rect width="600" height={off + 380} fill="#CEC6B7" />
        <rect x="442" width="158" height={off + 380} fill="url(#rs-stain)" />
        <rect width="442" height={off + 356} style={wallFill} />
        <rect x="441" y="23" width="3" height={off + 333} fill="#0F1B3D" opacity=".06" />

        {/* Tavan kornişi + maskeleme bandı */}
        <rect width="600" height="16" fill="#F7F5F0" />
        <rect y="16" width="600" height="7" fill="#FFC93C" />

        {tall ? (
          <g>
            {/* Naylonla sarılı avize */}
            <rect x="296" y="23" width="8" height="96" fill="#0F1B3D" />
            <path d="M232 214 C236 150 262 118 300 116 C338 118 364 150 368 214 Z" fill="#0F1B3D" />
            <path
              d="M220 226 C214 160 248 104 300 98 C352 104 386 160 380 226 C352 240 248 240 220 226 Z"
              fill="#FFFFFF"
              opacity=".5"
            />
            <path d="M262 112 C252 150 248 190 252 232 M338 112 C348 150 352 190 348 232" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".9" />
            <rect x="282" y="92" width="36" height="10" rx="3" fill="#FFC93C" />
          </g>
        ) : null}

        <g transform={`translate(0 ${off})`}>
          {/* Pencere — çerçevesi bantlı */}
          <rect x="62" y="78" width="156" height="196" rx="4" fill="#FFC93C" />
          <rect x="70" y="86" width="140" height="180" rx="2" fill="#FFFFFF" />
          <rect x="80" y="96" width="56" height="160" fill="#C9D6F7" />
          <rect x="144" y="96" width="56" height="160" fill="#C9D6F7" />
          <path d="M92 110 L124 110 M92 122 L112 122" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <rect x="56" y="270" width="168" height="12" rx="3" fill="#FFFFFF" />
          <rect x="56" y="282" width="168" height="5" fill="#FFC93C" />

          {/* Priz — maskeli */}
          <rect x="300" y="300" width="30" height="30" rx="4" fill="#FFFFFF" />
          <rect x="300" y="300" width="30" height="30" rx="4" fill="none" stroke="#FFC93C" strokeWidth="5" />

          {/* Süpürgelik + bant */}
          <rect y="362" width="600" height="18" fill="#FFFFFF" />
          <rect y="356" width="600" height="6" fill="#FFC93C" />

          {/* Zemin + koruma örtüsü */}
          <rect y="380" width="600" height="100" fill="#C9B48F" />
          <path d="M0 384 H600 V480 H0 Z" fill="#EDEAE2" />
          <path
            d="M40 410 C120 402 180 424 260 412 M300 440 C380 428 470 452 560 436 M90 462 C160 452 230 470 320 458"
            stroke="#D8D3C7"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <rect y="380" width="600" height="6" fill="#FFC93C" />

          {/* Koltuk + hışır örtü */}
          <g>
            <rect x="420" y="262" width="172" height="104" rx="18" fill="#1F3FD1" />
            <rect x="406" y="296" width="36" height="74" rx="12" fill="#1A36B8" />
            <rect x="572" y="296" width="36" height="74" rx="12" fill="#1A36B8" />
            <path d="M398 300 C400 262 420 244 470 246 C520 248 560 240 600 252 L612 400 L392 404 Z" fill="#FFFFFF" opacity=".62" />
            <path
              d="M430 254 C440 300 436 350 446 398 M500 250 C506 300 498 352 508 400 M566 250 C570 300 566 350 578 398"
              stroke="#FFFFFF"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              opacity=".9"
            />
            <path d="M392 404 L612 400" stroke="#FFC93C" strokeWidth="6" />
          </g>

          {/* Boya teknesi + kova */}
          <path d="M120 430 L214 430 L200 456 L132 456 Z" fill="#0F1B3D" />
          <path d="M128 434 L206 434 L198 450 L136 450 Z" style={wallFill} />
          <g>
            <rect x="236" y="398" width="58" height="62" rx="6" fill="#0F1B3D" />
            <rect x="236" y="392" width="58" height="12" rx="4" fill="#2E3A5C" />
            {/* Kova etiketi: boya damlası (yazı yok; küçük ekranda anlamsız harf gibi görünmesin) */}
            <rect x="244" y="414" width="42" height="22" rx="4" fill="#FFC93C" />
            <path d="M265 417.5 C268.5 422.5 270.5 425.5 270.5 428.2 A5.5 5.5 0 0 1 259.5 428.2 C259.5 425.5 261.5 422.5 265 417.5 Z" style={wallFill} stroke="#0F1B3D" strokeWidth="1.6" />
          </g>

          {/* Rulo */}
          <g style={{ animation: animated ? "rs-roll 4.2s cubic-bezier(.45,0,.55,1) infinite" : undefined }}>
            <rect x="374" y="200" width="74" height="28" rx="12" fill="#FFFFFF" />
            <rect x="374" y="200" width="74" height="28" rx="12" style={wallFill} opacity=".85" />
            <rect x="374" y="200" width="74" height="28" rx="12" fill="none" stroke="#0F1B3D" strokeWidth="3" />
            <path d="M448 214 H462 V246 H412 V282" stroke="#0F1B3D" strokeWidth="6" fill="none" strokeLinejoin="round" />
            <rect x="404" y="278" width="16" height="70" rx="7" fill="#FFC93C" />
          </g>
        </g>
      </svg>

      {labels ? (
        <figcaption className="pointer-events-none absolute inset-0">
          <span className="sr-only">Maskeleme bandı, hışır örtü ve zemin koruma örtüsü{tall ? ", naylonla sarılmış avize" : ""}.</span>
          {tall ? <Callout n={1} text="Avize sarılı" style={{ top: pct(-176), left: "64%" }} /> : null}
          <Callout n={tall ? 2 : 1} text="Maskeleme bandı" style={{ top: pct(tall ? 46 : 30), left: tall ? "27%" : "30%" }} />
          <Callout n={tall ? 3 : 2} text="Hışır örtü" style={{ top: pct(212), right: "3%" }} />
          <Callout n={tall ? 4 : 3} text="Zemin koruma" style={{ bottom: "4%", left: "3%" }} />
        </figcaption>
      ) : null}
    </figure>
  );
}

function Callout({ n, text, style }: { n: number; text: string; style: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className="absolute inline-flex items-center gap-1.5 rounded-md bg-ink py-1 pr-2.5 pl-1 text-[0.6875rem] font-semibold whitespace-nowrap text-white shadow-[0_6px_16px_-6px_rgb(15_27_61/0.6)] sm:text-[0.8125rem]"
    >
      <span className="grid size-[1.125rem] place-items-center rounded-[4px] bg-tape text-[0.625rem] text-ink sm:size-5 sm:text-xs">{n}</span>
      {text}
    </span>
  );
}
