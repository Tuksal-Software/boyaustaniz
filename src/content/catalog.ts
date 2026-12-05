/**
 * Hizmet kataloğu: URL'ler, menü yapısı ve hesaplayıcı eşleşmeleri.
 * Uzun sayfa metinleri `services.ts` içindedir; burası iskelettir.
 */
export const CATEGORY_SLUGS = ["ev-boyama", "bina-boyama", "is-yeri-boyama"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const SERVICE_SLUGS = [
  "daire-boyama",
  "tek-oda-ve-vurgu-duvari",
  "kapi-kasa-supurgelik-boyama",
  "mutfak-dolabi-boyama",
  "dis-cephe-boyama",
  "apartman-merdiven-boyama",
  "ofis-boyama",
  "magaza-dukkan-boyama",
  "kafe-restoran-boyama",
] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export type IconKey =
  | "home"
  | "sheet"
  | "wall"
  | "door"
  | "kitchen"
  | "facade"
  | "stairs"
  | "office"
  | "store"
  | "cup"
  | "building";

/** Hesaplayıcıdaki iş tipi */
export type JobKind = "daire" | "oda" | "dograma" | "mutfak" | "cephe" | "merdiven" | "isyeri";

export type CatalogService = {
  slug: ServiceSlug;
  category: CategorySlug;
  name: string;
  shortName: string;
  /** Boya kartelası kodu gibi kısa etiket — kartlarda kullanılır */
  code: string;
  icon: IconKey;
  job: JobKind;
  b2b: boolean;
  /** Kart üstündeki renk şeridi */
  swatch: string;
};

export type CatalogCategory = {
  slug: CategorySlug;
  name: string;
  short: string;
  icon: IconKey;
  blurb: string;
};

export const categoriesCatalog: CatalogCategory[] = [
  {
    slug: "ev-boyama",
    name: "Ev Boyama",
    short: "Ev",
    icon: "home",
    blurb: "Daire ve ev (eşyalı ya da boş), tek oda, kapı-kasa ve mutfak dolabı.",
  },
  {
    slug: "bina-boyama",
    name: "Bina Boyama",
    short: "Bina",
    icon: "building",
    blurb: "Dış cephe, apartman merdiveni ve ortak alanlar.",
  },
  {
    slug: "is-yeri-boyama",
    name: "İş Yeri Boyama",
    short: "İş yeri",
    icon: "office",
    blurb: "Ofis, mağaza ve kafe-restoran. Mesai dışı, faturalı.",
  },
];

export const servicesCatalog: CatalogService[] = [
  {
    slug: "daire-boyama",
    category: "ev-boyama",
    name: "Daire / Ev Boyama",
    shortName: "Daire / ev",
    code: "EV-01",
    icon: "home",
    job: "daire",
    b2b: false,
    swatch: "#E9E2D3",
  },
  {
    slug: "tek-oda-ve-vurgu-duvari",
    category: "ev-boyama",
    name: "Tek Oda ve Vurgu Duvarı",
    shortName: "Tek oda & vurgu duvarı",
    code: "EV-02",
    icon: "wall",
    job: "oda",
    b2b: false,
    swatch: "#5B6E5A",
  },
  {
    slug: "kapi-kasa-supurgelik-boyama",
    category: "ev-boyama",
    name: "Kapı, Kasa ve Süpürgelik Boyama",
    shortName: "Kapı, kasa, süpürgelik",
    code: "EV-03",
    icon: "door",
    job: "dograma",
    b2b: false,
    swatch: "#FBFAF6",
  },
  {
    slug: "mutfak-dolabi-boyama",
    category: "ev-boyama",
    name: "Mutfak Dolabı Boyama",
    shortName: "Mutfak dolabı",
    code: "EV-04",
    icon: "kitchen",
    job: "mutfak",
    b2b: false,
    swatch: "#2F4858",
  },
  {
    slug: "dis-cephe-boyama",
    category: "bina-boyama",
    name: "Dış Cephe Boyama",
    shortName: "Dış cephe",
    code: "BN-01",
    icon: "facade",
    job: "cephe",
    b2b: false,
    swatch: "#D8C7A8",
  },
  {
    slug: "apartman-merdiven-boyama",
    category: "bina-boyama",
    name: "Apartman Merdiven ve Ortak Alan Boyama",
    shortName: "Merdiven & ortak alan",
    code: "BN-02",
    icon: "stairs",
    job: "merdiven",
    b2b: false,
    swatch: "#B9C3C9",
  },
  {
    slug: "ofis-boyama",
    category: "is-yeri-boyama",
    name: "Ofis Boyama",
    shortName: "Ofis",
    code: "IS-01",
    icon: "office",
    job: "isyeri",
    b2b: true,
    swatch: "#DDE3FB",
  },
  {
    slug: "magaza-dukkan-boyama",
    category: "is-yeri-boyama",
    name: "Mağaza ve Dükkan Boyama",
    shortName: "Mağaza & dükkan",
    code: "IS-02",
    icon: "store",
    job: "isyeri",
    b2b: true,
    swatch: "#FFC93C",
  },
  {
    slug: "kafe-restoran-boyama",
    category: "is-yeri-boyama",
    name: "Kafe ve Restoran Boyama",
    shortName: "Kafe & restoran",
    code: "IS-03",
    icon: "cup",
    job: "isyeri",
    b2b: true,
    swatch: "#B5654A",
  },
];

export function serviceHref(s: Pick<CatalogService, "slug" | "category">): string {
  return `/${s.category}/${s.slug}`;
}

export function categoryHref(slug: CategorySlug): string {
  return `/${slug}`;
}

/**
 * Eski hizmet adresleri: eşyalı ve boş daire tek "Daire / Ev Boyama" çatısında birleşti.
 * Eski bağlantılar, paylaşılan hesaplar ve önbellekteki formlar bu eşlemeyle çalışmaya devam eder.
 */
export const LEGACY_SERVICE_SLUGS: Record<string, { slug: ServiceSlug; furnished: boolean }> = {
  "esyali-daire-boyama": { slug: "daire-boyama", furnished: true },
  "bos-daire-boyama": { slug: "daire-boyama", furnished: false },
};

export function getCatalogService(slug: string): CatalogService | undefined {
  return servicesCatalog.find((s) => s.slug === slug);
}

export function getCatalogCategory(slug: string): CatalogCategory | undefined {
  return categoriesCatalog.find((c) => c.slug === slug);
}

export function servicesIn(category: CategorySlug): CatalogService[] {
  return servicesCatalog.filter((s) => s.category === category);
}
