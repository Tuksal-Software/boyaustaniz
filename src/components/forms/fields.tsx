import type { ReactNode } from "react";

export function FieldLabel({
  htmlFor,
  children,
  optional,
  dark,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
  /** Koyu zeminde (açık renk yazı) */
  dark?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-1.5 flex items-baseline justify-between text-[0.9375rem] font-medium ${dark ? "text-white" : "text-ink"}`}
    >
      {children}
      {optional ? <span className={`text-xs font-normal ${dark ? "text-white/65" : "text-ink-60"}`}>isteğe bağlı</span> : null}
    </label>
  );
}

/**
 * Alan hatası. Koyu zeminde koyu kırmızı yazı okunmadığı için açık zemin üzerinde gösterilir;
 * açık zeminde kırmızı yazı yeterince kontrastlıdır.
 */
export function FieldError({ id, children, dark }: { id: string; children?: string; dark?: boolean }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className={`mt-1.5 flex items-start gap-1.5 text-sm font-medium ${
        dark ? "rounded-lg bg-danger-soft px-2.5 py-1.5 text-danger-ink" : "text-danger"
      }`}
    >
      <span aria-hidden="true" className="mt-[0.0625rem] grid size-4 flex-none place-items-center rounded-full bg-danger text-[0.6875rem] font-bold text-white">
        !
      </span>
      {children}
    </p>
  );
}

export const inputClass =
  "block w-full min-h-[3.25rem] rounded-xl border-0 bg-white px-4 text-[1.0625rem] text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-shadow placeholder:text-ink-40 focus:shadow-[inset_0_0_0_2px_var(--color-brand)] focus:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-danger)]";
