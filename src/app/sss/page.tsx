import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { FaqList } from "@/components/ui/faq-list";
import { CtaBand } from "@/components/ui/cta-band";
import { JsonLd } from "@/components/seo/json-ld";
import { homeFaqs } from "@/content/home";
import { categories } from "@/content/services";
import { faqJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sık Sorulan Sorular | Boya Badana",
  description:
    "Keşif, fiyat, garanti, eşyalı evde boyama, süre, boya markası, fatura ve ödeme hakkında sık sorulan soruların cevapları.",
  path: "/sss",
});

export default function Page() {
  const groups = [
    { id: "genel", title: "Genel", items: homeFaqs },
    ...categories.map((c) => ({ id: c.slug, title: c.name, items: c.faqs })),
  ];
  const all = groups.flatMap((g) => g.items);
  const unique = all.filter((f, i) => all.findIndex((x) => x.q === f.q) === i);

  return (
    <>
      <JsonLd data={faqJsonLd(unique)} />
      <PageHero
        crumbs={[{ name: "Sık sorulanlar", href: "/sss" }]}
        title="Aklınıza takılanlar."
        lede="Cevabını bulamadığınız bir soru varsa telefonla ya da WhatsApp'tan ustamıza doğrudan sorun."
        size="md"
      />
      {groups.map((g, i) => (
        <Section key={g.id} tone={i % 2 ? "paper" : "white"} labelledBy={`sss-${g.id}`} className="py-14! sm:py-20!">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading id={`sss-${g.id}`} title={g.title} />
            </div>
            <div className="lg:col-span-8">
              <FaqList items={g.items} schema={false} group={`sss-${g.id}`} />
            </div>
          </div>
        </Section>
      ))}
      <CtaBand />
    </>
  );
}
