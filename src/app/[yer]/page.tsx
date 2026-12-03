import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlacePage } from "@/components/place/place-page";
import { placeParams, resolvePlace } from "@/lib/places";
import { districtMeta, mahalleMeta } from "@/content/place-copy";
import { pageMetadata } from "@/lib/seo";

/** İlçe ("/kadikoy-boyaci") ve mahalle ("/kadikoy-caferaga-boyaci") sayfaları; tamamı build'de üretilir. */
export const instant = false;

export function generateStaticParams() {
  return placeParams();
}

export async function generateMetadata({ params }: PageProps<"/[yer]">): Promise<Metadata> {
  const place = resolvePlace((await params).yer);
  if (!place) return {};
  const meta = place.type === "ilce" ? districtMeta(place.district) : mahalleMeta(place.district, place.mahalle);
  return pageMetadata({ ...meta, path: `/${(await params).yer}`, absoluteTitle: true });
}

export default async function Page({ params }: PageProps<"/[yer]">) {
  const place = resolvePlace((await params).yer);
  if (!place) notFound();
  return <PlacePage place={place} />;
}
