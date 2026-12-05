import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { LeadForm } from "@/components/forms/lead-form";
import { IconClock, IconInvoice, IconMail, IconPhone, IconPin, IconWhatsApp } from "@/components/icons";
import { site, telHref, whatsappHref } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "İletişim | Telefon, WhatsApp ve E-posta",
  description: `Boya Ustanız'a ulaşın: ${site.phone.display}, WhatsApp ve ${site.email}. ${site.hours.label}. İstanbul'un 39 ilçesinde ücretsiz keşif.`,
  path: "/iletisim",
});

export default function Page() {
  const cards = [
    { icon: IconPhone, title: "Hemen arayın", value: site.phone.display, href: telHref, note: "En hızlı yol: ücretsiz keşif ve danışma", placement: "contact-phone" },
    { icon: IconWhatsApp, title: "WhatsApp", value: "Mesaj ve fotoğraf gönderin", href: whatsappHref(), note: "Fotoğrafla fiyat aralığı", placement: "contact-wa", external: true },
    {
      icon: IconMail,
      title: "E-posta",
      // Dar ekranda adres "@" işaretinden kırılsın; kesilmesin (… ile) ve sayfayı yana kaydırmasın
      value: (
        <>
          {site.email.split("@")[0]}@<wbr />
          {site.email.split("@")[1]}
        </>
      ),
      href: `mailto:${site.email}`,
      note: "Kurumsal teklif talepleri",
    },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ name: "İletişim", href: "/iletisim" }]}
        title="Bize ulaşın."
        lede="Arayın, yazın ya da formu doldurun. Keşif için size uygun günü birlikte belirleyelim."
        size="md"
      />
      <Section tone="white" labelledBy="contact-title" className="pt-12! sm:pt-16!">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="contact-title" className="sr-only">
              İletişim bilgileri
            </h2>
            <ul className="grid gap-3">
              {cards.map(({ icon: Icon, title, value, href, note, placement, external }) => (
                <li key={title}>
                  <a
                    href={href}
                    data-placement={placement}
                    {...(external ? { target: "_blank", rel: "noopener" } : {})}
                    className="group flex items-center gap-3 rounded-2xl bg-paper p-4 transition-colors hover:bg-paper-2 sm:gap-4 sm:p-5"
                  >
                    <span className="grid size-12 flex-none place-items-center rounded-xl bg-ink text-tape">
                      <Icon size={24} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.8125rem] font-semibold tracking-[0.12em] text-ink-40 uppercase">{title}</span>
                      <span className="tabular block text-[1.1875rem] font-semibold break-words group-hover:text-brand">{value}</span>
                      <span className="block text-[0.875rem] text-ink-60">{note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-8 grid gap-5 border-t border-ink/12 pt-8">
              <li className="flex gap-3">
                <IconClock size={22} className="mt-0.5 flex-none text-brand" />
                <div>
                  <p className="font-semibold">Çalışma saatleri</p>
                  <p className="text-ink-80">{site.hours.weekdays}</p>
                  <p className="text-ink-80">{site.hours.sunday}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <IconPin size={22} className="mt-0.5 flex-none text-brand" />
                <div>
                  <p className="font-semibold">Hizmet bölgesi</p>
                  <p className="text-ink-80">İstanbul&apos;un 39 ilçesi, Anadolu ve Avrupa yakası</p>
                </div>
              </li>
              <li className="flex gap-3">
                <IconInvoice size={22} className="mt-0.5 flex-none text-brand" />
                <div>
                  <p className="font-semibold">Kurumsal</p>
                  <p className="text-ink-80">Faturalı ve sözleşmeli hizmet, mesai dışı ve hafta sonu çalışma</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-[1.25rem] bg-paper p-5 sm:p-8">
              <SectionHeading title="Keşif randevusu isteyin" className="mb-6 [&_h2]:text-[1.75rem]" />
              <LeadForm />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
