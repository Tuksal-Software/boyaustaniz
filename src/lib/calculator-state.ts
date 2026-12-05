import { getCatalogService, LEGACY_SERVICE_SLUGS, type ServiceSlug, SERVICE_SLUGS } from "@/content/catalog";
import { districtNames } from "@/content/district-names";
import { defaultInput, formatTL, homePresets, type Estimate, type JobInput } from "./pricing";

/** Hizmete göre hesaplayıcının başlangıç girdisi */
export function inputForService(slug: ServiceSlug): JobInput {
  const svc = getCatalogService(slug)!;
  const base = defaultInput(svc.job);
  switch (slug) {
    case "daire-boyama":
      return { ...(base as Extract<JobInput, { kind: "daire" }>), furnished: true };
    case "ofis-boyama":
      return { ...(base as Extract<JobInput, { kind: "isyeri" }>), venue: "ofis" };
    case "magaza-dukkan-boyama":
      return { ...(base as Extract<JobInput, { kind: "isyeri" }>), venue: "magaza", area: 80, highCeiling: true };
    case "kafe-restoran-boyama":
      return { ...(base as Extract<JobInput, { kind: "isyeri" }>), venue: "kafe", area: 120, ceiling: true };
    default:
      return base;
  }
}

type FieldSpec = "num" | "bool" | readonly string[];

const SPEC: Record<JobInput["kind"], Record<string, FieldSpec>> = {
  daire: {
    area: "num",
    ceiling: "bool",
    furnished: "bool",
    darkColor: "bool",
    highCeiling: "bool",
    material: ["iscilik", "ekonomik", "standart", "premium"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
  oda: {
    mode: ["oda", "vurgu"],
    rooms: "num",
    walls: "num",
    size: ["kucuk", "orta", "buyuk"],
    ceiling: "bool",
    furnished: "bool",
    darkColor: "bool",
    material: ["iscilik", "ekonomik", "standart", "premium"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
  dograma: {
    doors: "num",
    skirting: "num",
    finish: ["standart", "lake"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
  mutfak: {
    fronts: "num",
    surface: ["ahsap", "membran"],
    finish: ["standart", "lake"],
    body: "bool",
    brand: ["filli", "permolit"],
  },
  cephe: {
    floors: "num",
    footprint: "num",
    quality: ["akrilik", "silikonlu"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
  merdiven: {
    floors: "num",
    railing: "bool",
    lobby: "bool",
    quality: ["standart", "premium"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
  isyeri: {
    venue: ["ofis", "magaza", "kafe"],
    area: "num",
    ceiling: "bool",
    highCeiling: "bool",
    schedule: ["mesai", "gece", "hafta-sonu"],
    darkColor: "bool",
    material: ["iscilik", "ekonomik", "standart", "premium"],
    condition: ["iyi", "orta", "kotu"],
    brand: ["filli", "permolit"],
  },
};

export function encodeState(service: ServiceSlug, input: JobInput, district?: string): string {
  const p = new URLSearchParams();
  p.set("hizmet", service);
  const spec = SPEC[input.kind];
  for (const key of Object.keys(spec)) {
    const v = (input as Record<string, unknown>)[key];
    if (typeof v === "boolean") p.set(key, v ? "1" : "0");
    else if (v !== undefined) p.set(key, String(v));
  }
  if (district) p.set("ilce", district);
  return p.toString();
}

/**
 * `fallback`: adreste `hizmet` yoksa parametreler bu hizmete göre okunur
 * (hizmet sayfasında ör. /ev-boyama/daire-boyama?furnished=0).
 */
export function decodeState(
  params: URLSearchParams,
  fallback?: ServiceSlug,
): {
  service?: ServiceSlug;
  input?: JobInput;
  district?: string;
} {
  const out: { service?: ServiceSlug; input?: JobInput; district?: string } = {};
  const ilce = params.get("ilce");
  if (ilce && districtNames.some((d) => d.slug === ilce)) out.district = ilce;

  // Kısayol: ?oda=2+1 → daire ön ayarı (eşyalı)
  const oda = params.get("oda");
  const preset = homePresets.find((p) => p.label === oda);

  const raw = params.get("hizmet") ?? "";
  // Eski adresler: hizmet=esyali-daire-boyama / bos-daire-boyama → daire-boyama + eşyalı/boş
  const legacy = LEGACY_SERVICE_SLUGS[raw];
  const service = (SERVICE_SLUGS as readonly string[]).includes(raw)
    ? (raw as ServiceSlug)
    : legacy
      ? legacy.slug
      : preset
        ? "daire-boyama"
        : fallback;
  if (!service) return out;
  out.service = service;

  const input = { ...inputForService(service) } as Record<string, unknown>;
  if (legacy && input.kind === "daire") input.furnished = legacy.furnished;
  if (preset && input.kind === "daire") input.area = preset.area;

  const spec = SPEC[input.kind as JobInput["kind"]];
  for (const [key, type] of Object.entries(spec)) {
    const v = params.get(key);
    if (v === null) continue;
    if (type === "num") {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) input[key] = n;
    } else if (type === "bool") {
      if (v === "1" || v === "0") input[key] = v === "1";
    } else if (type.includes(v)) {
      input[key] = v;
    }
  }
  // Eski paylaşım bağlantıları: ?offHours=1 → gece, ?offHours=0 → iş günleri
  if (input.kind === "isyeri" && params.get("schedule") === null) {
    const legacy = params.get("offHours");
    if (legacy === "1") input.schedule = "gece";
    else if (legacy === "0") input.schedule = "mesai";
  }
  out.input = input as JobInput;
  return out;
}

export function whatsappSummary(service: ServiceSlug, est: Estimate, districtName?: string): string {
  const svc = getCatalogService(service)!;
  const lines = [
    `Merhaba, sitenizdeki hesaplayıcıyla ${svc.name} için tahmini fiyat aldım:`,
    `• Kapsam: ${est.summary}`,
    `• Tahmini fiyat: ${formatTL(est.low)} – ${formatTL(est.high)}`,
    `• İlçe: ${districtName ?? "(yazınız)"}`,
    "Ücretsiz keşif için uygun gününüzü öğrenebilir miyim?",
  ];
  return lines.join("\n");
}
