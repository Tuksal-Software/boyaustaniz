"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  categoriesCatalog,
  getCatalogService,
  servicesIn,
  type JobKind,
  type ServiceSlug,
} from "@/content/catalog";
import { districtNames } from "@/content/district-names";
import { estimate, formatTL, type JobInput } from "@/lib/pricing";
import { decodeState, encodeState, inputForService, whatsappSummary } from "@/lib/calculator-state";
import { whatsappHref } from "@/config/site";
import { track } from "@/lib/track";
import { ServiceIcon } from "@/components/service-icon";
import { LeadForm } from "@/components/forms/lead-form";
import { IconArrowRight } from "@/components/icons";
import {
  ConditionFields,
  DetailFields,
  MaterialFields,
  SizeFields,
  StepBlock,
  conditionStepTitle,
  hasCondition,
  hasDetails,
  materialStepTitle,
} from "./job-fields";
import { Receipt } from "./receipt";

type Props = {
  initialService?: ServiceSlug;
  initialDistrict?: string;
  /** Hizmet seçici gösterilsin mi (hizmet sayfalarında gizlenebilir) */
  servicePicker?: boolean;
  /** Adres çubuğunu hesapla senkron tut (yalnızca /fiyat-hesapla) */
  syncUrl?: boolean;
  /** URL'deki parametreleri oku (hizmet seçici yoksa yalnızca bu hizmetinkileri) */
  readUrl?: boolean;
};

export function Calculator({
  initialService = "daire-boyama",
  initialDistrict,
  servicePicker = true,
  syncUrl = false,
  readUrl = false,
}: Props) {
  const [service, setService] = useState<ServiceSlug>(initialService);
  const [inputs, setInputs] = useState<Partial<Record<ServiceSlug, JobInput>>>(() => ({
    [initialService]: inputForService(initialService),
  }));
  const [district, setDistrict] = useState<string>(initialDistrict ?? "");
  const [showForm, setShowForm] = useState(false);
  const started = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [pillVisible, setPillVisible] = useState(false);

  // URL'den başlangıç durumu (paylaşılan bağlantılar ve ?oda=2+1 kısayolu).
  // Adres ilk çalışmada bir kez okunup saklanır: aşağıdaki eşitleme efekti adresi hemen yeniden yazar;
  // efekt ikinci kez çalışırsa (geliştirmede StrictMode) yazılmış adresi değil ilk adresi kullanmalı.
  const urlState = useRef<ReturnType<typeof decodeState> | null>(null);
  useEffect(() => {
    if (!readUrl) return;
    urlState.current ??= decodeState(new URLSearchParams(window.location.search), servicePicker ? undefined : initialService);
    const s = urlState.current;
    // Hizmet sayfasında başka bir hizmete geçilmez
    if (s.service && s.input && (servicePicker || s.service === initialService)) {
      const svc = s.service;
      const inp = s.input;
      // Adres çubuğu dış bir kaynaktır; yalnızca ilk yüklemede bir kez okunur.
      setService(svc);
      setInputs((prev) => ({ ...prev, [svc]: inp }));
    }
    if (s.district) setDistrict(s.district);
  }, [readUrl, servicePicker, initialService]);

  const input = inputs[service] ?? inputForService(service);
  const est = useMemo(() => estimate(input), [input]);
  const svc = getCatalogService(service)!;
  const districtName = districtNames.find((d) => d.slug === district)?.name;
  const query = encodeState(service, input, district || undefined);

  useEffect(() => {
    if (!syncUrl) return;
    const url = `${window.location.pathname}?${query}`;
    window.history.replaceState(window.history.state, "", url);
  }, [query, syncUrl]);

  const markStarted = useCallback(() => {
    if (started.current) return;
    started.current = true;
    track("calculator_start", { service });
  }, [service]);

  const update = useCallback(
    (patch: Partial<JobInput>) => {
      markStarted();
      setInputs((prev) => ({ ...prev, [service]: { ...(prev[service] ?? inputForService(service)), ...patch } as JobInput }));
    },
    [service, markStarted],
  );

  function chooseService(slug: ServiceSlug) {
    markStarted();
    setService(slug);
    setInputs((prev) => (prev[slug] ? prev : { ...prev, [slug]: inputForService(slug) }));
  }

  // Mobil yapışkan fiyat çubuğu: hesaplayıcı görünürken ve fiş görünmezken
  useEffect(() => {
    const root = rootRef.current;
    const receipt = receiptRef.current;
    if (!root || !receipt || typeof IntersectionObserver === "undefined") return;
    let rootIn = false;
    let receiptIn = false;
    const apply = () => setPillVisible(rootIn && !receiptIn);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === root) rootIn = e.isIntersecting;
          if (e.target === receipt) receiptIn = e.isIntersecting;
        }
        apply();
      },
      { threshold: [0, 0.15] },
    );
    io.observe(root);
    io.observe(receipt);
    return () => io.disconnect();
  }, []);

  function lockPrice() {
    track("calculator_estimate", { service, low: est.low, high: est.high });
    setShowForm(true);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const estimateText = `${svc.name}: ${est.summary}. Tahmin ${formatTL(est.low)} – ${formatTL(est.high)}`;
  const shareUrl = typeof window === "undefined" ? `/fiyat-hesapla?${query}` : `${window.location.origin}/fiyat-hesapla?${query}`;

  let stepNo = servicePicker ? 1 : 0;
  const n = () => String(++stepNo).padStart(2, "0");

  return (
    <div ref={rootRef} className="relative">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-9 lg:col-span-7">
          {servicePicker ? (
            <StepBlock n="01" title="Ne boyatıyorsunuz?">
              <div className="space-y-4">
                {categoriesCatalog.map((cat) => (
                  <fieldset key={cat.slug}>
                    <legend className="mb-2 text-[0.8125rem] font-semibold tracking-[0.12em] text-ink-40 uppercase">{cat.name}</legend>
                    <div className="flex flex-wrap gap-2">
                      {servicesIn(cat.slug).map((s) => (
                        <label key={s.slug} className="relative">
                          <input
                            type="radio"
                            name="calc-service"
                            value={s.slug}
                            checked={service === s.slug}
                            onChange={() => chooseService(s.slug)}
                            className="peer sr-only"
                          />
                          <span className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-white py-2 pr-4 pl-3 text-[0.9375rem] font-medium text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-colors peer-checked:bg-ink peer-checked:text-white peer-checked:shadow-none peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-40)]">
                            <ServiceIcon icon={s.icon} size={20} />
                            {s.shortName}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </StepBlock>
          ) : null}

          <StepBlock n={n()} title={sizeTitle(input.kind)} hint={sizeHint(input.kind)}>
            <SizeFields input={input} update={update} />
          </StepBlock>

          <StepBlock n={n()} title={materialStepTitle(input)}>
            <MaterialFields input={input} update={update} />
          </StepBlock>

          {hasDetails(input) ? (
            <StepBlock n={n()} title="Detaylar">
              <DetailFields input={input} update={update} />
            </StepBlock>
          ) : null}

          {hasCondition(input) ? (
            <StepBlock n={n()} title={conditionStepTitle(input)} hint="Emin değilseniz boş bırakın; keşifte birlikte bakarız.">
              <ConditionFields input={input} update={update} />
            </StepBlock>
          ) : null}

          <StepBlock n={n()} title="Hangi ilçedesiniz?" hint="Fiyatı değiştirmez; keşif gününü planlamamıza yardımcı olur.">
            <label className="sr-only" htmlFor="calc-district">
              İlçe
            </label>
            <select
              id="calc-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="block min-h-[3.25rem] w-full rounded-xl border-0 bg-white px-4 text-[1.0625rem] text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] focus:shadow-[inset_0_0_0_2px_var(--color-brand)] focus:outline-none sm:max-w-sm"
            >
              <option value="">İlçe seçin</option>
              {districtNames.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </StepBlock>
        </div>

        <aside className="lg:col-span-5" aria-label="Tahmini fiyat">
          <div ref={receiptRef} className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
            <Receipt
              est={est}
              title={`${svc.name} · ${est.summary}`}
              onLock={lockPrice}
              whatsappUrl={whatsappHref(whatsappSummary(service, est, districtName))}
              shareUrl={shareUrl}
              onWhatsapp={() => track("calculator_estimate", { service, channel: "whatsapp" })}
            />
          </div>
        </aside>
      </div>

      <div ref={formRef} id="kesif-formu" className="scroll-mt-[calc(var(--header-h)+1rem)]">
        {showForm ? (
          <div className="mt-12 grid gap-8 rounded-[1.5rem] bg-ink p-6 text-white on-dark sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="tape">Son adım</span>
              <h3 className="heading-md mt-4">Kesin fiyat için ücretsiz keşif.</h3>
              <p className="mt-3 text-white/75">
                Bilgilerinizi bırakın, sizi arayıp keşif gününü planlayalım. Keşifte ölçüyü alır, duvarları birlikte inceler ve
                kesin fiyatı yazılı teklifle veririz. Keşif ücretsizdir, sizi hiçbir şeye bağlamaz; anlaştığımız fiyat sonradan
                değişmez.
              </p>
              <p className="mt-5 rounded-xl bg-white/10 p-4 text-[0.9375rem] text-white/85">
                <span className="block text-xs font-semibold tracking-[0.14em] text-white/55 uppercase">Hesabınız</span>
                {estimateText}
              </p>
            </div>
            <div className="lg:col-span-7">
              <LeadForm
                service={service}
                district={district || undefined}
                furnished={input.kind === "daire" ? input.furnished : undefined}
                estimate={estimateText}
                dark
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobil yapışkan fiyat çubuğu */}
      <div
        aria-hidden={!pillVisible}
        className={`fixed inset-x-3 z-40 transition-[transform,opacity] duration-300 lg:hidden ${
          pillVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        style={{ bottom: "calc(var(--dock-h) + 0.625rem)" }}
      >
        <button
          type="button"
          tabIndex={pillVisible ? 0 : -1}
          onClick={() => receiptRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="flex w-full items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-left text-white shadow-float"
        >
          <span>
            <span className="block text-[0.6875rem] font-semibold tracking-[0.14em] text-white/60 uppercase">Tahmini fiyat</span>
            <span className="tabular block text-[1.125rem] font-bold">
              {formatTL(est.low).replace(" TL", "")} – {formatTL(est.high)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-tape px-3 py-2 text-sm font-semibold text-ink">
            Detay <IconArrowRight size={16} />
          </span>
        </button>
      </div>
    </div>
  );
}

function sizeTitle(kind: JobKind): string {
  switch (kind) {
    case "daire":
      return "Evin büyüklüğü";
    case "oda":
      return "Oda ya da duvar";
    case "dograma":
      return "Kaç kapı, ne kadar süpürgelik?";
    case "mutfak":
      return "Mutfağın büyüklüğü";
    case "cephe":
      return "Binanın büyüklüğü";
    case "merdiven":
      return "Apartmanın büyüklüğü";
    case "isyeri":
      return "İş yeri ve alan";
  }
}

function sizeHint(kind: JobKind): string | undefined {
  switch (kind) {
    case "daire":
      return "Net m²'yi bilmiyorsanız oda sayısını seçin; ortalama alanı biz yazalım.";
    case "cephe":
      return "Taban alanı, binanın bir katının yaklaşık büyüklüğüdür.";
    case "mutfak":
      return "Alt ve üst dolaplardaki tüm kapak ve çekmeceleri sayın.";
    default:
      return undefined;
  }
}
