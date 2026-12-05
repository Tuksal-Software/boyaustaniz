"use client";

import { useSyncExternalStore } from "react";
import { buildMonthLabel, istanbulMonthIso, labelFromIso } from "@/lib/month";

const noop = () => () => {};
const clientLabel = () => labelFromIso(istanbulMonthIso(new Date())) ?? "";
const serverLabel = () => buildMonthLabel() ?? "";

/**
 * İçinde bulunulan ay ("Aralık 2026"). Her ay kendiliğinden değişir.
 * Önceden üretilen HTML derleme ayını içerir; tarayıcıda güncel aya geçer (hidrasyon uyumsuzluğu olmadan).
 */
export function CurrentMonth() {
  const label = useSyncExternalStore(noop, clientLabel, serverLabel);
  return <>{label}</>;
}
