import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicePage } from "@/components/service/service-page";
import { getService } from "@/content/services";
import { servicesIn } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";

/** Sayfa tamamen URL parametresine bağlı; build sırasında statik üretilir. */
export const instant = false;

export function generateStaticParams() {
  return servicesIn("bina-boyama").map((s) => ({ service: s.slug }));
}

function load(slug: string) {
  const s = getService(slug);
  return s && s.category === "bina-boyama" ? s : undefined;
}

export async function generateMetadata({ params }: PageProps<"/bina-boyama/[service]">): Promise<Metadata> {
  const s = load((await params).service);
  if (!s) return {};
  return pageMetadata({ title: s.metaTitle, description: s.metaDescription, path: `/bina-boyama/${s.slug}`, absoluteTitle: true });
}

export default async function Page({ params }: PageProps<"/bina-boyama/[service]">) {
  const s = load((await params).service);
  if (!s) notFound();
  return <ServicePage service={s} />;
}
