"use client";

import {
  conditionLabels,
  homePresets,
  materialLabels,
  type Condition,
  type JobInput,
  type Material,
} from "@/lib/pricing";
import { AreaSlider, ChoiceCards, Stepper, Toggle } from "./controls";

type Update = (patch: Partial<JobInput>) => void;

const materialOptions = (["iscilik", "ekonomik", "standart", "premium"] as Material[]).map((m) => ({
  value: m,
  title: materialLabels[m].title,
  hint: materialLabels[m].hint,
  badge: m === "standart" ? "Önerilen" : undefined,
}));

function conditionOptions(kind: JobInput["kind"]) {
  const hints: Partial<Record<JobInput["kind"], Record<Condition, string>>> = {
    dograma: { iyi: "Boyası sağlam, sadece eskimiş", orta: "Çizik, darbe izi, hafif kabarma", kotu: "Kat kat eski yağlı boya, çatlak" },
    cephe: { iyi: "Solmuş ama sağlam", orta: "Kılcal çatlak, yer yer kabarma", kotu: "Dökülen sıva, nem izi, geniş çatlak" },
    merdiven: { iyi: "Sadece kirlenmiş", orta: "Darbe izleri, kılcal çatlaklar", kotu: "Rutubet, dökülme, kabarma" },
  };
  return (["iyi", "orta", "kotu"] as Condition[]).map((c) => ({
    value: c,
    title: conditionLabels[c].title,
    hint: hints[kind]?.[c] ?? conditionLabels[c].hint,
  }));
}

export function StepBlock({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 sm:grid-cols-[3.25rem_1fr]" aria-label={title}>
      <span aria-hidden="true" className="tabular hidden pt-0.5 text-[0.8125rem] font-semibold tracking-wider text-ink-40 sm:block">
        {n}
      </span>
      <div>
        <h3 className="flex items-baseline gap-2 text-[1.1875rem] font-semibold tracking-tight">
          <span aria-hidden="true" className="tabular text-sm font-semibold text-ink-40 sm:hidden">
            {n}
          </span>
          {title}
        </h3>
        {hint ? <p className="mt-1 text-[0.9375rem] text-ink-60">{hint}</p> : null}
        <div className="mt-3.5 space-y-2.5">{children}</div>
      </div>
    </section>
  );
}

/** 02 · Ölçü */
export function SizeFields({ input, update }: { input: JobInput; update: Update }) {
  switch (input.kind) {
    case "daire": {
      const active = homePresets.find((p) => p.area === input.area)?.label;
      return (
        <>
          <div role="group" aria-label="Oda sayısı" className="grid grid-cols-5 gap-2">
            {homePresets.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={active === p.label}
                onClick={() => update({ area: p.area })}
                className="min-h-12 rounded-xl bg-white text-[1rem] font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] transition-[box-shadow,background-color] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-40)] aria-pressed:bg-ink aria-pressed:text-white aria-pressed:shadow-none"
              >
                {p.label}
              </button>
            ))}
          </div>
          <AreaSlider label="Net alan" value={input.area} min={15} max={600} sliderMax={300} onChange={(area) => update({ area })} />
        </>
      );
    }
    case "oda":
      return (
        <>
          <ChoiceCards
            legend="Ne boyanacak"
            name="mode"
            value={input.mode}
            columns={2}
            onChange={(mode) => update({ mode })}
            options={[
              { value: "oda", title: "Odanın tamamı", hint: "Tüm duvarlar, isteğe göre tavan" },
              { value: "vurgu", title: "Vurgu duvarı", hint: "Tek ya da birkaç duvar, farklı renk" },
            ]}
          />
          {input.mode === "oda" ? (
            <Stepper label="Oda sayısı" value={input.rooms} min={1} max={6} onChange={(rooms) => update({ rooms })} />
          ) : (
            <Stepper label="Duvar sayısı" value={input.walls} min={1} max={4} onChange={(walls) => update({ walls })} />
          )}
          <ChoiceCards
            legend="Oda büyüklüğü"
            name="size"
            value={input.size}
            columns={3}
            onChange={(size) => update({ size })}
            options={[
              { value: "kucuk", title: "Küçük", hint: input.mode === "oda" ? "~9 m² · çocuk odası" : "~8 m² duvar" },
              { value: "orta", title: "Orta", hint: input.mode === "oda" ? "~14 m² · yatak odası" : "~11 m² duvar" },
              { value: "buyuk", title: "Büyük", hint: input.mode === "oda" ? "~20 m² · salon" : "~14 m² duvar" },
            ]}
          />
        </>
      );
    case "dograma":
      return (
        <>
          <Stepper label="Kapı + kasa (adet)" value={input.doors} min={0} max={40} onChange={(doors) => update({ doors })} />
          <Stepper
            label="Süpürgelik (metre)"
            value={input.skirting}
            min={0}
            max={400}
            step={5}
            unit="metre"
            onChange={(skirting) => update({ skirting })}
          />
          <p className="text-[0.8125rem] text-ink-60">İpucu: 2+1 bir dairede süpürgelik genellikle 45–60 metredir.</p>
        </>
      );
    case "mutfak":
      return (
        <>
          <div role="group" aria-label="Mutfak büyüklüğü" className="grid grid-cols-3 gap-2">
            {[
              { label: "Küçük", fronts: 12 },
              { label: "Orta", fronts: 18 },
              { label: "Büyük", fronts: 26 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={input.fronts === p.fronts}
                onClick={() => update({ fronts: p.fronts })}
                className="min-h-12 rounded-xl bg-white px-2 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] aria-pressed:bg-ink aria-pressed:text-white aria-pressed:shadow-none"
              >
                {p.label} <span className="font-normal opacity-70">· {p.fronts}</span>
              </button>
            ))}
          </div>
          <Stepper label="Kapak ve çekmece sayısı" value={input.fronts} min={4} max={60} onChange={(fronts) => update({ fronts })} />
        </>
      );
    case "cephe":
      return (
        <>
          <Stepper label="Kat sayısı (zemin dahil)" value={input.floors} min={1} max={20} onChange={(floors) => update({ floors })} />
          <AreaSlider
            label="Bina taban alanı"
            value={input.footprint}
            min={40}
            max={1500}
            sliderMax={600}
            onChange={(footprint) => update({ footprint })}
          />
        </>
      );
    case "merdiven":
      return <Stepper label="Kat sayısı (zemin dahil)" value={input.floors} min={1} max={30} onChange={(floors) => update({ floors })} />;
    case "isyeri":
      return (
        <>
          <ChoiceCards
            legend="İş yeri türü"
            name="venue"
            value={input.venue}
            columns={3}
            size="sm"
            onChange={(venue) => update({ venue })}
            options={[
              { value: "ofis", title: "Ofis" },
              { value: "magaza", title: "Mağaza" },
              { value: "kafe", title: "Kafe" },
            ]}
          />
          <AreaSlider label="Kullanım alanı" value={input.area} min={20} max={5000} sliderMax={1000} onChange={(area) => update({ area })} />
        </>
      );
  }
}

export function hasMaterial(input: JobInput): input is Extract<JobInput, { material: Material }> {
  return "material" in input;
}

/** 03 · Malzeme / bitiş */
export function MaterialFields({ input, update }: { input: JobInput; update: Update }) {
  if (hasMaterial(input)) {
    return (
      <ChoiceCards
        legend="Boya kimden"
        name="material"
        value={input.material}
        columns={4}
        onChange={(material) => update({ material })}
        options={materialOptions}
      />
    );
  }
  switch (input.kind) {
    case "dograma":
      return (
        <ChoiceCards
          legend="Bitiş"
          name="finish"
          value={input.finish}
          columns={2}
          onChange={(finish) => update({ finish })}
          options={[
            { value: "standart", title: "Standart", hint: "Su bazlı ahşap boyası, ipek mat" },
            { value: "lake", title: "Lake", hint: "Pürüzsüz, sert, kolay silinir", badge: "Popüler" },
          ]}
        />
      );
    case "mutfak":
      return (
        <>
          <ChoiceCards
            legend="Kapak yüzeyi"
            name="surface"
            value={input.surface}
            columns={2}
            onChange={(surface) => update({ surface })}
            options={[
              { value: "ahsap", title: "Ahşap / MDF lake", hint: "Boyalı ya da ham ahşap" },
              { value: "membran", title: "Membran / laminat", hint: "Parlak kaplama, astar gerekir" },
            ]}
          />
          <ChoiceCards
            legend="Bitiş"
            name="finish"
            value={input.finish}
            columns={2}
            onChange={(finish) => update({ finish })}
            options={[
              { value: "standart", title: "Standart", hint: "Rulo ile, ipek mat" },
              { value: "lake", title: "Lake", hint: "Sprey uygulama, fabrika görünümü", badge: "Önerilen" },
            ]}
          />
        </>
      );
    case "cephe":
      return (
        <ChoiceCards
          legend="Dış cephe boyası"
          name="quality"
          value={input.quality}
          columns={2}
          onChange={(quality) => update({ quality })}
          options={[
            { value: "akrilik", title: "Akrilik", hint: "Ekonomik, nefes alır" },
            { value: "silikonlu", title: "Silikonlu", hint: "Su iter, kir tutmaz, uzun ömürlü", badge: "Önerilen" },
          ]}
        />
      );
    case "merdiven":
      return (
        <ChoiceCards
          legend="Boya"
          name="quality"
          value={input.quality}
          columns={2}
          onChange={(quality) => update({ quality })}
          options={[
            { value: "standart", title: "Silinebilir", hint: "Yoğun trafiğe uygun", badge: "Önerilen" },
            { value: "premium", title: "Premium", hint: "Darbe ve lekeye ekstra dayanıklı" },
          ]}
        />
      );
    default:
      return null;
  }
}

/** 04 · Detaylar */
export function DetailFields({ input, update }: { input: JobInput; update: Update }) {
  switch (input.kind) {
    case "daire":
      return (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Toggle label="Tavanlar da boyansın" checked={input.ceiling} onChange={(ceiling) => update({ ceiling })} />
          <Toggle label="Ev eşyalı" hint="Örtme ve maskeleme işçiliği" checked={input.furnished} onChange={(furnished) => update({ furnished })} />
          <Toggle label="Renk değişimi" hint="Koyu renk ya da koyudan açığa" checked={input.darkColor} onChange={(darkColor) => update({ darkColor })} />
          <Toggle label="Tavan 3 m'den yüksek" checked={input.highCeiling} onChange={(highCeiling) => update({ highCeiling })} />
        </div>
      );
    case "oda":
      return (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {input.mode === "oda" ? (
            <Toggle label="Tavan da boyansın" checked={input.ceiling} onChange={(ceiling) => update({ ceiling })} />
          ) : null}
          <Toggle label="Oda eşyalı" checked={input.furnished} onChange={(furnished) => update({ furnished })} />
          <Toggle
            label="Koyu renk"
            hint={input.mode === "vurgu" ? "Tam örtücülük için 3 kat" : "Ekstra kat gerekebilir"}
            checked={input.darkColor}
            onChange={(darkColor) => update({ darkColor })}
          />
        </div>
      );
    case "mutfak":
      return <Toggle label="Gövde yan panelleri de boyansın" checked={input.body} onChange={(body) => update({ body })} />;
    case "merdiven":
      return (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Toggle label="Korkuluklar boyansın" hint="Zımpara, antipas, son kat" checked={input.railing} onChange={(railing) => update({ railing })} />
          <Toggle label="Giriş holü dahil" checked={input.lobby} onChange={(lobby) => update({ lobby })} />
        </div>
      );
    case "isyeri":
      return (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Toggle label="Mesai dışı / hafta sonu" hint="İşiniz durmadan, gece ya da hafta sonu" checked={input.offHours} onChange={(offHours) => update({ offHours })} />
          <Toggle label="Tavan dahil" checked={input.ceiling} onChange={(ceiling) => update({ ceiling })} />
          <Toggle label="Yüksek tavan (3,5 m+)" checked={input.highCeiling} onChange={(highCeiling) => update({ highCeiling })} />
          <Toggle label="Koyu / kurumsal renk" checked={input.darkColor} onChange={(darkColor) => update({ darkColor })} />
        </div>
      );
    default:
      return null;
  }
}

export function hasDetails(input: JobInput): boolean {
  return ["daire", "oda", "mutfak", "merdiven", "isyeri"].includes(input.kind);
}

export function hasCondition(input: JobInput): input is Extract<JobInput, { condition: Condition }> {
  return "condition" in input;
}

/** 05 · Durum */
export function ConditionFields({ input, update }: { input: JobInput; update: Update }) {
  if (!hasCondition(input)) return null;
  return (
    <ChoiceCards
      legend="Yüzeyin durumu"
      name="condition"
      value={input.condition}
      columns={3}
      onChange={(condition) => update({ condition })}
      options={conditionOptions(input.kind)}
    />
  );
}

export function materialStepTitle(input: JobInput): string {
  if (hasMaterial(input)) return "Boya kimden?";
  if (input.kind === "mutfak") return "Yüzey ve bitiş";
  if (input.kind === "dograma") return "Bitiş";
  return "Boya";
}

export function conditionStepTitle(input: JobInput): string {
  if (input.kind === "cephe") return "Cephenin durumu";
  if (input.kind === "dograma") return "Kapıların durumu";
  return "Duvarların durumu";
}
