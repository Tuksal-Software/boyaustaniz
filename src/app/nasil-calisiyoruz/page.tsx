import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { ProcessSection } from "@/components/sections/process-section";
import { ProtectionSection } from "@/components/sections/protection-section";
import { PromiseSection } from "@/components/sections/promise-section";
import { B2BSection } from "@/components/sections/b2b-section";
import { CtaBand } from "@/components/ui/cta-band";
import { RoomScene } from "@/components/illustrations/room-scene";
import { fearsAndAnswers, processSteps, protectionSteps } from "@/content/home";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Nasıl Çalışıyoruz | Keşiften Temiz Teslime",
  description:
    "İlk telefondan temiz teslime: ücretsiz keşif, yazılı sabit teklif, eşyaları örtme, maskeleme, 2 kat boya, günlük toparlık ve birlikte teslim kontrolü.",
  path: "/nasil-calisiyoruz",
});

export default function Page() {
  return (
    <>
      <PageHero
        crumbs={[{ name: "Nasıl çalışıyoruz", href: "/nasil-calisiyoruz" }]}
        eyebrow="Düzenli, temiz, yazılı"
        title="Önce koruma, sonra boya, en son temiz teslim."
        lede="Boyacıdan korkulan dört şey var: eşyaya zarar, gelmeyen usta, değişen fiyat ve kirli teslim. Çalışma düzenimizi bu dördüne göre kurduk."
        aside={<RoomScene className="shadow-[0_30px_60px_-30px_rgb(15_27_61/0.45)]" />}
      />
      <ProcessSection steps={processSteps} />
      <ProtectionSection steps={protectionSteps} />
      <PromiseSection title="Dört korkuya dört yazılı cevap." items={fearsAndAnswers} />
      <B2BSection />
      <CtaBand />
    </>
  );
}
