import Link from "next/link";
import { RoomScene } from "@/components/illustrations/room-scene";
import { TrustBadges } from "@/components/trust/trust-badges";
import { ProtectionPoints } from "@/components/trust/protection-points";
import { IconArrowRight } from "@/components/icons";
import { homePresets } from "@/lib/pricing";

export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className="on-dark relative overflow-hidden bg-brand text-white">
      <div className="container-x relative grid gap-10 pt-7 pb-10 sm:pt-12 lg:grid-cols-12 lg:gap-8 lg:pt-12 lg:pb-0">
        <div className="lg:col-span-7 lg:pb-[6.5rem]">
          <p className="tape rise-in">İstanbul · Ev, bina ve iş yeri boyama</p>
          <h1 id="hero-title" className="display-xl rise-in mt-4 sm:mt-5" style={{ animationDelay: "60ms" }}>
            Duvarınız{" "}
            <span className="relative inline-block px-[0.12em]">
              <span aria-hidden="true" className="peel-in absolute inset-x-0 top-[0.1em] bottom-[0.02em] -z-0 rounded-[0.14em] bg-tape" />
              <span className="relative text-ink">usta işi</span>
            </span>{" "}
            olsun.
          </h1>
          <p className="lede rise-in mt-4 max-w-xl text-white/85 sm:mt-5" style={{ animationDelay: "120ms" }}>
            Eşyalarınızı hışır örtüyle sarıyor, kenarları bantlıyoruz.{" "}
            <span className="hidden sm:inline">Söz verdiğimiz gün başlıyor, yazılı fiyatın üstüne tek kuruş eklemiyor, evinizi temiz teslim ediyoruz.</span>
            <span className="sm:hidden">Yazılı fiyatın üstüne tek kuruş eklemiyoruz.</span>
          </p>
          <ProtectionPoints dark compactOnMobile className="rise-in mt-5" />
          <div className="rise-in mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:gap-3" style={{ animationDelay: "180ms" }}>
            <Link href="/fiyat-hesapla" className="btn btn-tape px-3 sm:px-[1.375rem]">
              <span className="sm:hidden">Fiyat hesapla</span>
              <span className="hidden sm:inline">Fiyatını hemen hesapla</span>
              <IconArrowRight size={20} className="hidden sm:block" />
            </Link>
            <Link href="/ucretsiz-kesif" className="btn btn-ghost-light px-3 sm:px-[1.375rem]">
              <span className="sm:hidden">Ücretsiz keşif</span>
              <span className="hidden sm:inline">Ücretsiz keşif iste</span>
            </Link>
          </div>
          <TrustBadges dark className="rise-in mt-5 sm:mt-8 lg:mt-9" />
        </div>

        <div className="relative lg:col-span-5 lg:self-end">
          <div className="relative mx-auto max-w-[34rem] lg:hidden">
            <RoomScene className="shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]" />
          </div>
          <div className="relative ml-auto hidden max-w-[31rem] lg:block">
            <RoomScene tall className="rounded-b-none shadow-[0_40px_80px_-40px_rgb(0_0_0/0.6)]" />
          </div>
        </div>
      </div>

      {/* Markanın sarı bandı: hızlı başlangıç */}
      <div className="relative bg-ink lg:bg-transparent">
        <div className="lg:absolute lg:right-0 lg:bottom-0 lg:left-auto lg:w-[min(58rem,62vw)]">
          <div className="bg-tape text-ink lg:rounded-tl-[1.25rem]">
            <div className="container-x flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between lg:w-auto lg:max-w-none lg:flex-col lg:items-start lg:justify-start lg:gap-3 lg:px-8 lg:pr-[17rem] xl:flex-row xl:items-center xl:gap-6">
              <p className="text-[1.0625rem] font-semibold">
                Daireniz kaç oda? <span className="font-normal text-ink-80">Fiyatı hemen görün.</span>
              </p>
              <ul className="grid grid-cols-5 gap-2 sm:flex">
                {homePresets.map((p) => (
                  <li key={p.label}>
                    <Link
                      href={`/fiyat-hesapla?oda=${encodeURIComponent(p.label)}`}
                      className="tabular flex min-h-11 items-center justify-center rounded-lg bg-ink px-3.5 text-[0.9875rem] font-semibold text-white transition-colors hover:bg-brand"
                      aria-label={`${p.label} daire için fiyat hesapla`}
                    >
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
