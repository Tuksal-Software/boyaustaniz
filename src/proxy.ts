import { NextResponse, type NextRequest } from "next/server";
import { CATEGORY_SLUGS, servicesCatalog } from "@/content/catalog";
import { placeParams } from "@/lib/places";

/**
 * Dinamik rotalarda (/[yer], /{kategori}/[service]) var olmayan adresleri
 * render başlamadan yakalayıp gerçek 404 durum koduyla döndürür.
 * (Cache Components'te sayfa içindeki notFound() akış başladıktan sonra 200 kalır.)
 */
const STATIC_TOP = new Set([
  "hizmetler",
  ...CATEGORY_SLUGS,
  "fiyat-hesapla",
  "ucretsiz-kesif",
  "renk-kartelasi",
  "renk-dene",
  "istanbul-boyaci",
  "garanti",
  "nasil-calisiyoruz",
  "sss",
  "iletisim",
  "kvkk",
  "cerez-politikasi",
  "bulunamadi",
]);
const PLACES = new Set(placeParams().map((p) => p.yer));
const SERVICES = new Set(servicesCatalog.map((s) => `${s.category}/${s.slug}`));

export function isKnownPath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
  if (parts.length === 0) return true;
  if (parts.length === 1) return STATIC_TOP.has(parts[0]) || PLACES.has(parts[0]);
  if (parts.length === 2 && (CATEGORY_SLUGS as readonly string[]).includes(parts[0])) return SERVICES.has(`${parts[0]}/${parts[1]}`);
  // Diğer derinlikler hiçbir rotayla eşleşmez; Next.js zaten 404 döner.
  return true;
}

export function proxy(request: NextRequest) {
  if (isKnownPath(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/bulunamadi", request.url), { status: 404 });
}

export const config = {
  // Statik dosyalar, Next.js iç yolları ve uzantılı dosyalar hariç
  matcher: ["/((?!_next/|api/|.*\\.[a-z0-9]+$).*)"],
};
