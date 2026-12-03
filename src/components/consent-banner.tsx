"use client";

import Link from "next/link";
import { useSyncExternalStore, useState } from "react";

const KEY = "bu-consent";

function readConsent(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return "unavailable";
  }
}

const subscribe = () => () => {};

/** Çerez onayı — yalnızca analiz/reklam etiketleri etkinse gösterilir. */
export function ConsentBanner() {
  const stored = useSyncExternalStore(subscribe, readConsent, () => "ssr");
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || stored !== null) return null;

  function decide(granted: boolean) {
    try {
      localStorage.setItem(KEY, granted ? "granted" : "denied");
    } catch {}
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (granted && typeof w.gtag === "function") {
      w.gtag("consent", "update", {
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
        analytics_storage: "granted",
      });
    }
    setDismissed(true);
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Çerez tercihi"
      className="fixed inset-x-3 bottom-[calc(var(--dock-h)+0.75rem)] z-[60] mx-auto max-w-xl rounded-2xl bg-ink p-5 text-white shadow-float on-dark lg:right-auto lg:bottom-6 lg:left-6"
    >
      <p className="text-[0.9375rem] leading-relaxed text-white/85">
        Reklamlarımızın işe yarayıp yaramadığını ölçmek için çerez kullanmak istiyoruz. Zorunlu olmayan çerezler
        yalnızca onay verirseniz çalışır.{" "}
        <Link href="/cerez-politikasi" className="underline underline-offset-2">
          Ayrıntılar
        </Link>
      </p>
      <div className="mt-4 flex gap-2.5">
        <button type="button" onClick={() => decide(true)} className="btn btn-tape btn-sm flex-1">
          Kabul et
        </button>
        <button type="button" onClick={() => decide(false)} className="btn btn-ghost-light btn-sm flex-1">
          Reddet
        </button>
      </div>
    </div>
  );
}
