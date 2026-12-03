import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ConversionDock } from "@/components/layout/conversion-dock";
import { JsonLd } from "@/components/seo/json-ld";
import { Analytics } from "@/components/analytics";
import { businessJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { site } from "@/config/site";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Boya Ustanız | İstanbul Boya Badana, Sabit Fiyat ve Garanti",
    template: "%s | Boya Ustanız",
  },
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: site.name,
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: site.name, capable: true, statusBarStyle: "default" },
  category: "home services",
};

export const viewport: Viewport = {
  themeColor: "#1f3fd1",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={outfit.variable} data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <main id="icerik" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
        <ConversionDock />
        <JsonLd data={[businessJsonLd(), websiteJsonLd()]} />
        <Analytics />
      </body>
    </html>
  );
}
