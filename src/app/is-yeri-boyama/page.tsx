import type { Metadata } from "next";
import { CategoryPage } from "@/components/service/category-page";
import { getCategory } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

const cat = getCategory("is-yeri-boyama")!;

export const metadata: Metadata = pageMetadata({
  title: cat.metaTitle,
  description: cat.metaDescription,
  path: "/is-yeri-boyama",
  absoluteTitle: true,
});

export default function Page() {
  return <CategoryPage slug="is-yeri-boyama" />;
}
