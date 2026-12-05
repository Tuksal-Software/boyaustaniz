import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/brand/logo";
import { IconMail, IconPhone, IconWhatsApp, IconClock, IconPin, IconInstagram } from "@/components/icons";
import { site, telHref, whatsappHref } from "@/config/site";
import { servicesCatalog, serviceHref } from "@/content/catalog";
import { districtHref, districtNames } from "@/content/district-names";

const POPULAR = [
  "kadikoy",
  "besiktas",
  "uskudar",
  "atasehir",
  "sisli",
  "maltepe",
  "bakirkoy",
  "sariyer",
  "kartal",
  "beylikduzu",
  "umraniye",
  "basaksehir",
];

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  const popular = POPULAR.map((slug) => districtNames.find((d) => d.slug === slug)!).filter(Boolean);
  return (
    <footer className="on-dark relative overflow-hidden bg-ink text-white" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Site haritası ve iletişim
      </h2>

      <div className="container-x grid gap-12 pt-16 pb-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo variant="dark" height={32} />
          <p className="mt-5 max-w-xs text-[0.9875rem] leading-relaxed text-white/70">
            İstanbul&apos;da ev, bina ve iş yeri boyama. Ücretsiz keşif, yazılı sabit fiyat, temiz teslimat ve işçilik
            garantisi.
          </p>
          <ul className="mt-7 space-y-3 text-[0.9875rem]">
            <li>
              <a href={telHref} data-placement="footer" className="group inline-flex items-center gap-3 font-semibold">
                <IconPhone size={20} className="flex-none text-tape" />
                <span className="leading-tight">
                  <span className="block text-[0.8125rem] font-semibold text-tape">Hemen arayın, ücretsiz keşif</span>
                  <span className="tabular block group-hover:text-tape">{site.phone.display}</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={whatsappHref()}
                data-placement="footer"
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-3 hover:text-tape"
              >
                <IconWhatsApp size={20} className="text-wa" />
                WhatsApp&apos;tan yazın
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 hover:text-tape">
                <IconMail size={20} className="text-tape" />
                {site.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-3 text-white/70">
              <IconClock size={20} className="text-tape" />
              {site.hours.label}
            </li>
            <li className="flex items-center gap-3 text-white/70">
              <IconPin size={20} className="text-tape" />
              İstanbul&apos;un 39 ilçesi
            </li>
            {site.social.instagram ? (
              <li>
                <a href={site.social.instagram} target="_blank" rel="noopener" className="inline-flex items-center gap-3 hover:text-tape">
                  <IconInstagram size={20} className="text-tape" />
                  Instagram
                </a>
              </li>
            ) : null}
          </ul>
        </div>

        <nav aria-label="Hizmetler" className="md:col-span-3">
          <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">Hizmetler</p>
          <ul className="space-y-2.5 text-[0.9375rem]">
            {servicesCatalog.map((s) => (
              <li key={s.slug}>
                <Link href={serviceHref(s)} className="text-white/85 hover:text-tape">
                  {s.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Bölgeler" className="md:col-span-3">
          <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">Bölgeler</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[0.9375rem]">
            {popular.map((d) => (
              <li key={d.slug}>
                <Link href={districtHref(d.slug)} className="text-white/85 hover:text-tape">
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/istanbul-boyaci" className="mt-4 inline-flex text-[0.9375rem] font-semibold text-tape hover:underline">
            Tüm 39 ilçe →
          </Link>
        </nav>

        <nav aria-label="Kurumsal" className="md:col-span-2">
          <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-white/50 uppercase">Boya Ustanız</p>
          <ul className="space-y-2.5 text-[0.9375rem]">
            {[
              ["/fiyat-hesapla", "Fiyat hesapla"],
              ["/ucretsiz-kesif", "Ücretsiz keşif"],
              ["/renk-kartelasi", "Renk kartelası"],
              ["/renk-dene", "Odanızda renk deneyin"],
              ["/nasil-calisiyoruz", "Nasıl çalışıyoruz"],
              ["/garanti", "Garanti"],
              ["/sss", "Sık sorulanlar"],
              ["/iletisim", "İletişim"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-white/85 hover:text-tape">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>
            © <CopyrightYear /> {site.name} · {site.domain}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>
              <Link href="/kvkk" className="hover:text-white">
                KVKK aydınlatma metni
              </Link>
            </li>
            <li>
              <Link href="/cerez-politikasi" className="hover:text-white">
                Çerez politikası
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
