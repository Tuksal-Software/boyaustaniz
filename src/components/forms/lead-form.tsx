"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { submitLead } from "@/app/actions/lead";
import { formatPhoneInput, normalizePhone, WHEN_OPTIONS, type LeadFieldErrors, type LeadState } from "@/lib/lead-schema";
import { servicesCatalog, type ServiceSlug } from "@/content/catalog";
import { districtNames } from "@/content/district-names";
import { site, telHref, whatsappHref } from "@/config/site";
import { track } from "@/lib/track";
import { IconArrowRight, IconCheck, IconPhone, IconWhatsApp } from "@/components/icons";
import { FieldError, FieldLabel, inputClass } from "./fields";

type Props = {
  service?: ServiceSlug;
  /** Hizmet seçimi gizlensin mi (hizmet sayfalarında zaten belli) */
  lockService?: boolean;
  district?: string;
  estimate?: string;
  submitLabel?: string;
  dark?: boolean;
};

const initial: LeadState = { status: "idle" };

export function LeadForm({ service, lockService, district, estimate, submitLabel = "Ücretsiz keşif iste", dark }: Props) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [state, formAction] = useActionState(submitLead, initial);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(0);
  const [clientErrors, setClientErrors] = useState<LeadFieldErrors>({});
  const [phone, setPhone] = useState("");
  const [svc, setSvc] = useState<string>(service ?? "");
  const [dist, setDist] = useState<string>(district ?? "");
  const [showNote, setShowNote] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // Hesaplayıcıda hizmet/ilçe değişince formu da güncelle (render sırasında senkronizasyon)
  const [prevProps, setPrevProps] = useState({ service, district });
  if (prevProps.service !== service || prevProps.district !== district) {
    setPrevProps({ service, district });
    if (service && service !== prevProps.service) setSvc(service);
    if (district && district !== prevProps.district) setDist(district);
  }

  useEffect(() => {
    if (state.status === "ok") {
      track("lead_submit", { service: svc || undefined, district: dist || undefined });
      resultRef.current?.focus();
    }
  }, [state, svc, dist]);

  const serverErrors = state.status === "invalid" ? state.errors : {};
  const errors: LeadFieldErrors = { ...serverErrors, ...clientErrors };

  function validate(fd: FormData): LeadFieldErrors {
    const e: LeadFieldErrors = {};
    if (String(fd.get("name") ?? "").trim().length < 2) e.name = "Adınızı yazın.";
    if (!normalizePhone(String(fd.get("phone") ?? ""))) e.phone = "Geçerli bir telefon numarası yazın (05xx xxx xx xx).";
    if (!fd.get("consent")) e.consent = "Devam etmek için aydınlatma metnini onaylayın.";
    return e;
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    fd.set("startedAt", String(startedAt.current));
    const e = validate(fd);
    setClientErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    fd.set("page", window.location.pathname);
    startTransition(() => formAction(fd));
  }

  if (state.status === "ok") {
    return (
      <div
        ref={resultRef}
        tabIndex={-1}
        role="status"
        className={`rounded-2xl p-6 outline-none sm:p-8 ${dark ? "bg-white text-ink" : "bg-white shadow-card"}`}
      >
        <span className="grid size-12 place-items-center rounded-xl bg-ok text-white">
          <IconCheck size={28} />
        </span>
        <h3 className="mt-5 text-2xl leading-tight font-semibold tracking-tight">
          Teşekkürler{state.name ? `, ${state.name.split(" ")[0]}` : ""}. Talebiniz bize ulaştı.
        </h3>
        <p className="mt-3 text-ink-60">
          Keşif günü için sizi <strong className="text-ink">{site.phone.display}</strong> numarasından arayacağız. Talep
          numaranız: <strong className="tabular text-ink">{state.ref}</strong>
        </p>
        <p className="mt-4 rounded-xl bg-paper p-4 text-[0.9375rem] text-ink-80">
          İpucu: Boyanacak duvarların birkaç fotoğrafını WhatsApp&apos;tan gönderirseniz keşif daha kısa sürer.
        </p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappHref(`Merhaba, ${state.ref} numaralı keşif talebim için fotoğraf gönderiyorum.`)}
            target="_blank"
            rel="noopener"
            data-placement="lead-success"
            className="btn btn-wa"
          >
            <IconWhatsApp size={20} /> Fotoğraf gönder
          </a>
          <a href={telHref} data-placement="lead-success" className="btn btn-ghost">
            <IconPhone size={20} /> Hemen ara
          </a>
        </div>
      </div>
    );
  }

  const muted = dark ? "text-white/70" : "text-ink-60";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-4" aria-describedby={id("privacy")}>
      <input type="hidden" name="estimate" value={estimate ?? ""} />
      {/* Bal küpü */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Web siteniz</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={id("name")}>
            <span className={dark ? "text-white" : undefined}>Adınız</span>
          </FieldLabel>
          <input
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            placeholder="Ad Soyad"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? id("name-err") : undefined}
            className={inputClass}
            defaultValue={state.status === "invalid" ? state.values.name : undefined}
          />
          <FieldError id={id("name-err")}>{errors.name}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={id("phone")}>
            <span className={dark ? "text-white" : undefined}>Telefon</span>
          </FieldLabel>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            placeholder="05xx xxx xx xx"
            value={phone}
            onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? id("phone-err") : undefined}
            className={`${inputClass} tabular`}
          />
          <FieldError id={id("phone-err")}>{errors.phone}</FieldError>
        </div>
      </div>

      <div className={`grid gap-4 ${lockService ? "" : "sm:grid-cols-2"}`}>
        {lockService ? (
          <input type="hidden" name="service" value={svc} />
        ) : (
          <div>
            <FieldLabel htmlFor={id("service")} optional>
              <span className={dark ? "text-white" : undefined}>Hizmet</span>
            </FieldLabel>
            <select id={id("service")} name="service" value={svc} onChange={(e) => setSvc(e.target.value)} className={`${inputClass} pr-10`}>
              <option value="">Seçiniz</option>
              {servicesCatalog.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <FieldLabel htmlFor={id("district")} optional>
            <span className={dark ? "text-white" : undefined}>İlçe</span>
          </FieldLabel>
          <select id={id("district")} name="district" value={dist} onChange={(e) => setDist(e.target.value)} className={`${inputClass} pr-10`}>
            <option value="">Seçiniz</option>
            <optgroup label="Anadolu Yakası">
              {districtNames
                .filter((d) => d.side === "anadolu")
                .map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Avrupa Yakası">
              {districtNames
                .filter((d) => d.side === "avrupa")
                .map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>
      </div>

      <fieldset>
        <legend className={`mb-2 text-[0.9375rem] font-medium ${dark ? "text-white" : "text-ink"}`}>Keşif için uygun zaman</legend>
        <div className="grid grid-cols-3 gap-2">
          {WHEN_OPTIONS.map((o, i) => (
            <label key={o.value} className="relative">
              <input type="radio" name="when" value={o.value} defaultChecked={i === 2} className="peer sr-only" />
              <span
                className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-2 text-center text-[0.9375rem] font-medium transition-colors peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${
                  dark ? "bg-white/10 text-white" : "bg-white text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)]"
                }`}
              >
                {o.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {showNote ? (
        <div>
          <FieldLabel htmlFor={id("note")} optional>
            <span className={dark ? "text-white" : undefined}>Notunuz</span>
          </FieldLabel>
          <textarea
            id={id("note")}
            name="note"
            rows={3}
            maxLength={1000}
            placeholder="Örn. salon ve iki yatak odası, tavanlarda küçük çatlaklar var."
            className={`${inputClass} py-3`}
            autoFocus
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowNote(true)}
          className={`text-[0.9375rem] font-medium underline underline-offset-4 ${dark ? "text-white/85" : "text-brand"}`}
        >
          + Not eklemek istiyorum
        </button>
      )}

      <div>
        <label className={`flex cursor-pointer items-start gap-3 text-[0.875rem] leading-snug ${muted}`}>
          <input
            type="checkbox"
            name="consent"
            required
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? id("consent-err") : undefined}
            className="mt-0.5 size-5 flex-none accent-brand"
          />
          <span id={id("privacy")}>
            <Link href="/kvkk" target="_blank" className="underline underline-offset-2">
              KVKK aydınlatma metnini
            </Link>{" "}
            okudum; keşif randevusu için benimle iletişime geçilmesini kabul ediyorum.
          </span>
        </label>
        <FieldError id={id("consent-err")}>{errors.consent}</FieldError>
      </div>

      {state.status === "error" ? (
        <div role="alert" className="rounded-xl bg-danger/10 p-4 text-[0.9375rem] text-ink">
          <p className="font-medium">{state.message}</p>
          <a
            href={whatsappHref(state.whatsappText)}
            target="_blank"
            rel="noopener"
            data-placement="lead-fallback"
            className="btn btn-wa btn-sm mt-3"
          >
            <IconWhatsApp size={18} /> WhatsApp&apos;tan gönder
          </a>
        </div>
      ) : null}

      <button type="submit" disabled={pending} className={`btn w-full ${dark ? "btn-tape" : "btn-primary"} disabled:opacity-70`}>
        {pending ? "Gönderiliyor…" : submitLabel}
        {!pending ? <IconArrowRight size={20} /> : null}
      </button>
      <p className={`text-center text-[0.8125rem] ${muted}`}>
        Keşif ücretsizdir ve sizi hiçbir şeye bağlamaz.
      </p>
    </form>
  );
}
