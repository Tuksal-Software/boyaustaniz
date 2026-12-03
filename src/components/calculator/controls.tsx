"use client";

import { useId, type ReactNode } from "react";
import { IconMinus, IconPlus } from "@/components/icons";

/** Yerel radio düğmeleri üzerine kurulu, klavye ve ekran okuyucu dostu seçim kartları */
export function ChoiceCards<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  columns = 3,
  size = "md",
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; title: ReactNode; hint?: ReactNode; badge?: string }[];
  onChange: (v: T) => void;
  columns?: 2 | 3 | 4 | 5;
  size?: "sm" | "md";
}) {
  const uid = useId();
  const cols = { 2: "grid-cols-2", 3: "grid-cols-2 sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4", 5: "grid-cols-3 sm:grid-cols-5" }[columns];
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label key={o.value} className="relative block">
              <input
                type="radio"
                name={`${uid}-${name}`}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="peer sr-only"
              />
              <span
                className={`flex h-full cursor-pointer flex-col justify-center rounded-xl bg-white px-3.5 shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-[box-shadow,background-color] peer-checked:bg-brand-50 peer-checked:shadow-[inset_0_0_0_2px_var(--color-brand)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-40)] ${
                  size === "sm" ? "min-h-12 py-2 text-center" : "min-h-[4.25rem] py-3"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`font-semibold text-ink ${size === "sm" ? "w-full text-[1rem]" : "text-[0.9875rem]"}`}>{o.title}</span>
                  {o.badge ? (
                    <span className="rounded-md bg-tape px-1.5 py-0.5 text-[0.6875rem] font-semibold whitespace-nowrap text-ink">
                      {o.badge}
                    </span>
                  ) : null}
                </span>
                {o.hint ? <span className="mt-0.5 text-[0.8125rem] leading-snug text-ink-60">{o.hint}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: ReactNode;
  hint?: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex min-h-[3.75rem] cursor-pointer items-center justify-between gap-4 rounded-xl bg-white px-4 py-3 shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-shadow has-checked:shadow-[inset_0_0_0_2px_var(--color-brand)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
    >
      <span>
        <span className="block text-[0.9875rem] leading-tight font-semibold text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-[0.8125rem] leading-snug text-ink-60">{hint}</span> : null}
      </span>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 flex-none rounded-full bg-ink/15 transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-300 peer-checked:bg-brand peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className="flex min-h-[3.75rem] items-center justify-between gap-3 rounded-xl bg-white py-2 pr-2 pl-4 shadow-[inset_0_0_0_1.5px_var(--color-line)]">
      <label htmlFor={id} className="text-[0.9875rem] leading-tight font-semibold text-ink">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => set(value - step)}
          disabled={value <= min}
          aria-label={`${label}: azalt`}
          className="grid size-11 place-items-center rounded-lg bg-paper text-ink transition-colors hover:bg-paper-2 disabled:opacity-35"
        >
          <IconMinus size={18} />
        </button>
        <span className="relative">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) set(n);
            }}
            className="tabular h-11 w-[4.5rem] rounded-lg bg-transparent text-center text-[1.125rem] font-semibold text-ink [appearance:textfield] focus:bg-paper focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {unit ? <span className="sr-only">{unit}</span> : null}
        </span>
        <button
          type="button"
          onClick={() => set(value + step)}
          disabled={value >= max}
          aria-label={`${label}: artır`}
          className="grid size-11 place-items-center rounded-lg bg-paper text-ink transition-colors hover:bg-paper-2 disabled:opacity-35"
        >
          <IconPlus size={18} />
        </button>
      </div>
    </div>
  );
}

/** m² kaydırıcısı + sayı kutusu (cetvel görünümlü) */
export function AreaSlider({
  label,
  value,
  min,
  max,
  sliderMax,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  sliderMax?: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const sMax = sliderMax ?? max;
  const pct = ((Math.min(value, sMax) - min) / (sMax - min)) * 100;
  return (
    <div className="rounded-xl bg-white p-4 shadow-[inset_0_0_0_1.5px_var(--color-line)]">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={`${id}-n`} className="text-[0.9875rem] font-semibold text-ink">
          {label}
        </label>
        <span className="flex items-baseline gap-1">
          <input
            id={`${id}-n`}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) onChange(Math.min(max, Math.max(0, n)));
            }}
            onBlur={() => onChange(Math.min(max, Math.max(min, value)))}
            className="tabular h-11 w-[5.5rem] rounded-lg bg-paper text-center text-[1.25rem] font-semibold text-ink [appearance:textfield] focus:outline-2 focus:outline-brand [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-ink-60">m²</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={sMax}
        step={1}
        value={Math.min(value, sMax)}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`${label} kaydırıcı`}
        className="bu-range mt-4 w-full"
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
      />
      <div aria-hidden="true" className="ruler mt-1 h-3 text-ink/25" />
      <div aria-hidden="true" className="tabular mt-0.5 flex justify-between text-xs text-ink-40">
        <span>{min} m²</span>
        <span>{sMax}+ m²</span>
      </div>
    </div>
  );
}
