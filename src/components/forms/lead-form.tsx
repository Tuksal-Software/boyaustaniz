"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { submitLead } from "@/app/actions/lead";
import {
  formatPhoneInput,
  FURNISHED_OPTIONS,
  LEAD_MESSAGES,
  normalizePhone,
  WHEN_OPTIONS,
  type LeadFieldErrors,
  type LeadState,
} from "@/lib/lead-schema";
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
  /** Daire / ev boyamada başlangıç seçimi (hesaplayıcıdaki "Daire eşyalı" anahtarı) */
  furnished?: boolean;
  estimate?: string;
  submitLabel?: string;
  dark?: boolean;
};

type FieldKey = keyof LeadFieldErrors;

const initial: LeadState = { status: "idle" };
const furnishedValue = (f: boolean | undefined) => (f === undefined ? "" : f ? "esyali" : "bos");

export function LeadForm({ service, lockService, district, furnished, estimate, submitLabel = "Ücretsiz keşif iste", dark }: Props) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [state, formAction] = useActionState(submitLead, initial);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(0);
  const [errors, setErrors] = useState<LeadFieldErrors>({});
  const [phone, setPhone] = useState("");
  const [svc, setSvc] = useState<string>(service ?? "");
  const [dist, setDist] = useState<string>(district ?? "");
  const [furn, setFurn] = useState<string>(furnishedValue(furnished));
  const [when, setWhen] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Hesaplayıcıda hizmet/ilçe/eşyalı değişince formu da güncelle (render sırasında senkronizasyon)
  const [prevProps, setPrevProps] = useState({ service, district, furnished });
  if (prevProps.service !== service || prevProps.district !== district || prevProps.furnished !== furnished) {
    setPrevProps({ service, district, furnished });
    if (service && service !== prevProps.service) setSvc(service);
    if (district && district !== prevProps.district) setDist(district);
    if (furnished !== undefined && furnished !== prevProps.furnished) setFurn(furnishedValue(furnished));
  }

  // Sunucu doğrulaması alan hatası döndürdüyse aynı alanlarda göster
  const [prevState, setPrevState] = useState(state);
  if (prevState !== state) {
    setPrevState(state);
    if (state.status === "invalid") setErrors(state.errors);
  }

  useEffect(() => {
    if (state.status === "ok") {
      track("lead_submit", { service: svc || undefined, district: dist || undefined });
      resultRef.current?.focus();
    } else if (state.status === "invalid") {
      focusFirstInvalid(formRef.current, state.errors);
    }
    // svc/dist yalnızca ölçüm etiketi; durum değişimi tetikler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  /** Kullanıcı bir alanı düzeltince o alanın hatasını kaldır */
  const clear = (k: FieldKey) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  function validate(fd: FormData): LeadFieldErrors {
    const e: LeadFieldErrors = {};
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    if (get("name").length < 2) e.name = LEAD_MESSAGES.name;
    if (!normalizePhone(get("phone"))) e.phone = LEAD_MESSAGES.phone;
    if (!get("service")) e.service = LEAD_MESSAGES.service;
    if (!get("district")) e.district = LEAD_MESSAGES.district;
    if (get("service") === "daire-boyama" && !get("furnished")) e.furnished = LEAD_MESSAGES.furnished;
    if (!get("when")) e.when = LEAD_MESSAGES.when;
    if (!fd.get("consent")) e.consent = LEAD_MESSAGES.consent;
    return e;
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    fd.set("startedAt", String(startedAt.current));
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).length) {
      focusFirstInvalid(formRef.current, e);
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
            <IconPhone size={20} /> Hemen arayın
          </a>
        </div>
      </div>
    );
  }

  const muted = dark ? "text-white/75" : "text-ink-60";
  const errorCount = Object.values(errors).filter(Boolean).length;
  const describedBy = (k: FieldKey) => (errors[k] ? id(`${k}-err`) : undefined);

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
          <FieldLabel htmlFor={id("name")} dark={dark}>
            Adınız
          </FieldLabel>
          <input
            id={id("name")}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            placeholder="Ad Soyad"
            onChange={() => clear("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            className={inputClass}
          />
          <FieldError id={id("name-err")} dark={dark}>
            {errors.name}
          </FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={id("phone")} dark={dark}>
            Telefon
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
            onChange={(e) => {
              setPhone(formatPhoneInput(e.target.value));
              clear("phone");
            }}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy("phone")}
            className={`${inputClass} tabular`}
          />
          <FieldError id={id("phone-err")} dark={dark}>
            {errors.phone}
          </FieldError>
        </div>
      </div>

      <div className={`grid gap-4 ${lockService ? "" : "sm:grid-cols-2"}`}>
        {lockService ? (
          <input type="hidden" name="service" value={svc} />
        ) : (
          <div>
            <FieldLabel htmlFor={id("service")} dark={dark}>
              Hizmet
            </FieldLabel>
            <select
              id={id("service")}
              name="service"
              required
              value={svc}
              onChange={(e) => {
                setSvc(e.target.value);
                clear("service");
                // Eşyalı/boş sorusu yalnızca daire boyamada var; başka hizmete geçince eski hatası kalmasın
                if (e.target.value !== "daire-boyama") clear("furnished");
              }}
              aria-invalid={errors.service ? true : undefined}
              aria-describedby={describedBy("service")}
              className={`${inputClass} pr-10`}
            >
              <option value="">Seçiniz</option>
              {servicesCatalog.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
            <FieldError id={id("service-err")} dark={dark}>
              {errors.service}
            </FieldError>
          </div>
        )}
        <div>
          <FieldLabel htmlFor={id("district")} dark={dark}>
            İlçe
          </FieldLabel>
          <select
            id={id("district")}
            name="district"
            required
            value={dist}
            onChange={(e) => {
              setDist(e.target.value);
              clear("district");
            }}
            aria-invalid={errors.district ? true : undefined}
            aria-describedby={describedBy("district")}
            className={`${inputClass} pr-10`}
          >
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
          <FieldError id={id("district-err")} dark={dark}>
            {errors.district}
          </FieldError>
        </div>
      </div>

      {svc === "daire-boyama" ? (
        <RadioPills
          name="furnished"
          legend="Daireniz eşyalı mı, boş mu?"
          options={FURNISHED_OPTIONS}
          value={furn}
          onChange={(v) => {
            setFurn(v);
            clear("furnished");
          }}
          error={errors.furnished}
          errorId={id("furnished-err")}
          dark={dark}
        />
      ) : null}

      <RadioPills
        name="when"
        legend="Keşif için uygun zaman"
        options={WHEN_OPTIONS}
        value={when}
        onChange={(v) => {
          setWhen(v);
          clear("when");
        }}
        error={errors.when}
        errorId={id("when-err")}
        dark={dark}
      />

      <div>
        <FieldLabel htmlFor={id("note")} optional dark={dark}>
          Notunuz
        </FieldLabel>
        <textarea
          id={id("note")}
          name="note"
          rows={3}
          maxLength={1000}
          placeholder="Örn. salon ve iki yatak odası, tavanlarda küçük çatlaklar var."
          onChange={() => clear("note")}
          aria-invalid={errors.note ? true : undefined}
          aria-describedby={describedBy("note")}
          className={`${inputClass} py-3`}
        />
        <FieldError id={id("note-err")} dark={dark}>
          {errors.note}
        </FieldError>
      </div>

      <div>
        <label className={`flex cursor-pointer items-start gap-3 text-[0.875rem] leading-snug ${muted}`}>
          <input
            type="checkbox"
            name="consent"
            required
            onChange={() => clear("consent")}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={describedBy("consent")}
            className="mt-0.5 size-5 flex-none accent-brand"
          />
          <span id={id("privacy")}>
            <Link href="/kvkk" target="_blank" className="underline underline-offset-2">
              KVKK aydınlatma metnini
            </Link>{" "}
            okudum; keşif randevusu için benimle iletişime geçilmesini kabul ediyorum.
          </span>
        </label>
        <FieldError id={id("consent-err")} dark={dark}>
          {errors.consent}
        </FieldError>
      </div>

      {state.status === "error" ? (
        <div
          role="alert"
          className="rounded-xl bg-danger-soft p-4 text-[0.9375rem] text-danger-ink shadow-[inset_4px_0_0_var(--color-danger)]"
        >
          <p className="font-semibold">{state.message}</p>
          <p className="mt-1 text-ink-80">Bilgileriniz hazır; tek dokunuşla WhatsApp&apos;tan gönderin ya da hemen arayın.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={whatsappHref(state.whatsappText)}
              target="_blank"
              rel="noopener"
              data-placement="lead-fallback"
              className="btn btn-wa btn-sm"
            >
              <IconWhatsApp size={18} /> WhatsApp&apos;tan gönder
            </a>
            <a href={telHref} data-placement="lead-fallback" className="btn btn-primary btn-sm">
              <IconPhone size={18} /> Hemen arayın: <span className="tabular">{site.phone.display}</span>
            </a>
          </div>
        </div>
      ) : null}

      {errorCount > 0 ? (
        <p className={`text-center text-sm font-medium ${dark ? "text-white" : "text-danger"}`}>
          Göndermek için işaretli {errorCount === 1 ? "alanı" : `${errorCount} alanı`} doldurun.
        </p>
      ) : null}

      <button type="submit" disabled={pending} className={`btn w-full ${dark ? "btn-tape" : "btn-primary"} disabled:opacity-70`}>
        {pending ? "Gönderiliyor…" : submitLabel}
        {!pending ? <IconArrowRight size={20} /> : null}
      </button>
      <p className={`text-center text-[0.8125rem] ${muted}`}>Keşif ücretsizdir ve sizi hiçbir şeye bağlamaz.</p>
    </form>
  );
}

/** Hata olduğunda odaklanma sırası (formdaki görünüş sırası) */
const FIELD_ORDER: FieldKey[] = ["name", "phone", "service", "district", "furnished", "when", "note", "consent"];

function focusFirstInvalid(form: HTMLFormElement | null, e: LeadFieldErrors) {
  const first = FIELD_ORDER.find((k) => e[k]);
  if (first) form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
}

function RadioPills({
  name,
  legend,
  options,
  value,
  onChange,
  error,
  errorId,
  dark,
}: {
  name: string;
  legend: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
  errorId: string;
  dark?: boolean;
}) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={`mb-2 text-[0.9375rem] font-medium ${dark ? "text-white" : "text-ink"}`}>{legend}</legend>
      <div className={`grid gap-2 ${options.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input
              type="radio"
              name={name}
              value={o.value}
              required
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span
              className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-2 text-center text-[0.9375rem] font-medium transition-colors peer-checked:bg-tape peer-checked:text-ink peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${
                dark ? "bg-white/10 text-white" : "bg-white text-ink"
              } ${
                error
                  ? dark
                    ? "shadow-[inset_0_0_0_2px_var(--color-danger-soft)]"
                    : "shadow-[inset_0_0_0_2px_var(--color-danger)]"
                  : dark
                    ? ""
                    : "shadow-[inset_0_0_0_1.5px_var(--color-line)]"
              }`}
            >
              {o.label}
            </span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} dark={dark}>
        {error}
      </FieldError>
    </fieldset>
  );
}
