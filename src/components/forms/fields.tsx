import type { ReactNode } from "react";

export function FieldLabel({ htmlFor, children, optional }: { htmlFor: string; children: ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-[0.9375rem] font-medium text-ink">
      {children}
      {optional ? <span className="text-xs font-normal text-ink-40">isteğe bağlı</span> : null}
    </label>
  );
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-danger">
      {children}
    </p>
  );
}

export const inputClass =
  "block w-full min-h-[3.25rem] rounded-xl border-0 bg-white px-4 text-[1.0625rem] text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-shadow placeholder:text-ink-40 focus:shadow-[inset_0_0_0_2px_var(--color-brand)] focus:outline-none aria-[invalid=true]:shadow-[inset_0_0_0_2px_var(--color-danger)]";
