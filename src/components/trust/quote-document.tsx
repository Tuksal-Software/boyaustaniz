import { IconCheck } from "@/components/icons";
import { site } from "@/config/site";

export type QuoteSample = {
  place: string;
  job: string;
  scope: string[];
  start: string;
  end: string;
  total: string;
};

export const DEFAULT_QUOTE: QuoteSample = {
  place: "Kadıköy · Caferağa",
  job: "2+1 eşyalı daire · 85 m²",
  scope: [
    "Duvarlar ve tavanlar, 2 kat silinebilir boya",
    "Eşyalara hışır örtü, kenarlara maskeleme bandı",
    "Dübel delikleri ve çatlaklara alçı, zımpara, astar",
    "Kapı kasaları ve süpürgelik kenarları",
    "Her akşam toparlık, son gün detaylı temizlik",
  ],
  start: "Salı 09:00",
  end: "Perşembe 18:00",
  total: "31.750 TL",
};

/**
 * Yazılı sabit teklifin kağıt görünümlü örneği.
 * "Sürpriz maliyet yok" vaadini somutlaştırır.
 */
export function QuoteDocument({ quote = DEFAULT_QUOTE, className = "" }: { quote?: QuoteSample; className?: string }) {
  return (
    <figure
      className={`relative mx-auto w-full max-w-[27rem] rotate-[-1.2deg] rounded-[0.875rem] bg-white p-6 text-ink shadow-[0_2px_0_rgb(15_27_61/0.06),0_30px_60px_-28px_rgb(15_27_61/0.55)] sm:p-7 ${className}`}
      aria-label="Örnek yazılı teklif"
    >
      {/* Üstteki bant parçaları */}
      <span aria-hidden="true" className="absolute -top-3 left-8 h-6 w-20 rotate-[-4deg] rounded-[3px] bg-tape/90" />
      <span aria-hidden="true" className="absolute -top-3 right-8 h-6 w-16 rotate-[5deg] rounded-[3px] bg-tape/90" />

      <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-4">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-ink-60 uppercase">Yazılı teklif</p>
          <p className="mt-1 text-lg leading-tight font-semibold">{quote.job}</p>
          <p className="text-sm text-ink-60">{quote.place}</p>
        </div>
        <span className="rounded-md bg-paper px-2 py-1 text-[0.6875rem] font-semibold tracking-wide text-ink-60 uppercase">
          Örnek
        </span>
      </div>

      <figcaption className="sr-only">Örnek: keşif sonrası verilen yazılı ve sabit fiyat teklifi</figcaption>

      <p className="mt-4 text-[0.6875rem] font-semibold tracking-[0.16em] text-ink-40 uppercase">Kapsam</p>
      <ul className="mt-2 space-y-2">
        {quote.scope.map((s) => (
          <li key={s} className="flex gap-2.5 text-[0.9375rem] leading-snug">
            <IconCheck size={18} className="mt-0.5 flex-none text-brand" />
            {s}
          </li>
        ))}
      </ul>

      <dl className="mt-5 grid gap-2 border-t border-dashed border-line pt-4 pr-28 text-sm min-[26rem]:grid-cols-2 min-[26rem]:gap-3 sm:pr-0">
        <div>
          <dt className="text-ink-40">Başlangıç</dt>
          <dd className="font-semibold">{quote.start}</dd>
        </div>
        <div>
          <dt className="text-ink-40">Teslim</dt>
          <dd className="font-semibold">{quote.end}</dd>
        </div>
      </dl>

      <div className="mt-5 flex items-end justify-between gap-3 rounded-xl bg-paper p-4">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.16em] text-ink-60 uppercase">Toplam</p>
          <p className="tabular text-[1.625rem] leading-none font-bold tracking-tight whitespace-nowrap sm:text-[1.875rem]">
            {quote.total}
          </p>
        </div>
        <p className="max-w-[7.5rem] text-right text-xs leading-snug text-ink-60 sm:max-w-[9rem]">
          {site.guaranteeMonths / 12} yıl yazılı işçilik garantisi
        </p>
      </div>

      {/* Mühür */}
      <div
        aria-hidden="true"
        className="absolute right-2 bottom-[6.5rem] grid size-[5.75rem] rotate-[12deg] place-items-center rounded-full border-[3px] border-brand text-center text-brand sm:-right-6 sm:bottom-24 sm:size-[6.5rem]"
        style={{ background: "rgb(255 255 255 / 0.92)" }}
      >
        <div className="grid size-[4.9rem] place-items-center rounded-full border border-dashed border-brand/70 sm:size-[5.6rem]">
          <span className="text-[0.6875rem] leading-tight font-bold tracking-[0.12em] uppercase">
            Sabit
            <br />
            fiyat
            <br />
            <span className="text-[0.5625rem] font-semibold tracking-[0.08em]">değişmez</span>
          </span>
        </div>
      </div>
    </figure>
  );
}
