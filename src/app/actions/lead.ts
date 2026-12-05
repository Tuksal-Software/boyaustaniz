"use server";

import { headers } from "next/headers";
import { leadSchema, type LeadFieldErrors, type LeadState } from "@/lib/lead-schema";
import { deliverLead, leadWhatsappText } from "@/lib/lead-delivery";
import { LEGACY_SERVICE_SLUGS } from "@/content/catalog";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string, now: number): boolean {
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

function makeRef(now: number): string {
  const rand = Math.floor(Math.random() * 36 ** 2)
    .toString(36)
    .padStart(2, "0");
  return `BU-${now.toString(36).slice(-5).toUpperCase()}${rand.toUpperCase()}`;
}

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const now = Date.now();
  const values = Object.fromEntries(
    ["name", "phone", "district", "service", "when", "furnished", "note", "estimate", "consent", "website", "page", "startedAt"].map((k) => [
      k,
      String(formData.get(k) ?? ""),
    ]),
  );
  // Eski formlar (önbellekte kalmış sayfalar): eşyalı/boş daire → daire-boyama + eşyalı/boş
  const legacy = LEGACY_SERVICE_SLUGS[values.service];
  if (legacy) {
    values.service = legacy.slug;
    if (!values.furnished) values.furnished = legacy.furnished ? "esyali" : "bos";
  }

  const parsed = leadSchema.safeParse({ ...values, consent: values.consent || undefined });
  if (!parsed.success) {
    const errors: LeadFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof LeadFieldErrors;
      if (key === ("website" as string)) continue;
      if (key && !errors[key]) errors[key] = issue.message;
    }
    // Bal küpü dolu → bot; sessizce "başarılı" göster
    if (values.website) return { status: "ok", ref: makeRef(now), name: "" };
    return { status: "invalid", errors, values };
  }

  // Çok hızlı gönderim (insan için olanaksız) → bot
  const startedAt = Number(values.startedAt);
  if (Number.isFinite(startedAt) && startedAt > 0 && now - startedAt < 1500) {
    return { status: "ok", ref: makeRef(now), name: parsed.data.name };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const whatsappText = leadWhatsappText(parsed.data);

  if (rateLimited(ip, now)) {
    return {
      status: "error",
      message: "Kısa sürede çok sayıda talep aldık.",
      whatsappText,
    };
  }

  const ref = makeRef(now);
  const ok = await deliverLead({
    ...parsed.data,
    ref,
    page: values.page.slice(0, 200) || "/",
    createdAt: new Date(now).toISOString(),
    userAgent: h.get("user-agent")?.slice(0, 200) ?? undefined,
  });

  if (!ok) {
    return {
      status: "error",
      message: "Talebinizi şu an iletemedik.",
      whatsappText,
    };
  }

  return { status: "ok", ref, name: parsed.data.name };
}
