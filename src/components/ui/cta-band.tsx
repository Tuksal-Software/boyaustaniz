import Link from "next/link";
import { IconArrowRight, IconPhone, IconWhatsApp } from "@/components/icons";
import { site, telHref, whatsappHref } from "@/config/site";

/** Sayfa sonu çağrı bandı — sarı bant zemin */
export function CtaBand({
  title = "Duvarınız usta işi olsun.",
  text = "Bugün arayın, ücretsiz keşif için size en yakın günü ayıralım. Fiyatı yerinde, yazılı olarak verelim.",
  whatsappMessage,
}: {
  title?: string;
  text?: string;
  whatsappMessage?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-tape text-ink">
      <div className="container-x relative grid gap-10 py-16 md:py-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 id="cta-title" className="display-lg">
            {title}
          </h2>
          <p className="lede mt-5 max-w-xl text-ink-80">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col lg:items-stretch">
          <Link href="/ucretsiz-kesif" className="btn btn-ink w-full sm:w-auto lg:w-full">
            Ücretsiz keşif randevusu <IconArrowRight size={20} />
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <a href={telHref} data-placement="cta-band" className="btn btn-ghost w-full">
              <IconPhone size={20} /> <span className="tabular">Ara</span>
            </a>
            <a
              href={whatsappHref(whatsappMessage)}
              data-placement="cta-band"
              target="_blank"
              rel="noopener"
              className="btn btn-ghost w-full"
            >
              <IconWhatsApp size={20} /> WhatsApp
            </a>
          </div>
          <p className="text-center text-sm text-ink-80 lg:text-left">
            {site.hours.label} · <span className="tabular">{site.phone.display}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
