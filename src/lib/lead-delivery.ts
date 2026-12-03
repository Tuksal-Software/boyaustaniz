import "server-only";
import type { Lead } from "./lead-schema";
import { getCatalogService } from "@/content/catalog";
import { districtNames } from "@/content/district-names";
import { WHEN_OPTIONS } from "./lead-schema";

export type LeadRecord = Lead & { ref: string; page: string; createdAt: string; userAgent?: string };

function readable(lead: LeadRecord): string {
  const service = lead.service ? getCatalogService(lead.service)?.name : undefined;
  const district = lead.district ? districtNames.find((d) => d.slug === lead.district)?.name : undefined;
  const when = lead.when ? WHEN_OPTIONS.find((w) => w.value === lead.when)?.label : undefined;
  return [
    `Yeni keşif talebi · ${lead.ref}`,
    `Ad: ${lead.name}`,
    `Telefon: ${lead.phone}`,
    service ? `Hizmet: ${service}` : null,
    district ? `İlçe: ${district}` : null,
    when ? `Uygun zaman: ${when}` : null,
    lead.estimate ? `Hesaplayıcı: ${lead.estimate}` : null,
    lead.note ? `Not: ${lead.note}` : null,
    `Sayfa: ${lead.page}`,
    `Zaman: ${lead.createdAt}`,
  ]
    .filter(Boolean)
    .join("\n");
}

type Channel = { name: string; send: (lead: LeadRecord) => Promise<void> };

function channels(): Channel[] {
  const list: Channel[] = [];
  const env = process.env;

  if (env.LEAD_WEBHOOK_URL) {
    list.push({
      name: "webhook",
      async send(lead) {
        const res = await fetch(env.LEAD_WEBHOOK_URL!, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...lead, text: readable(lead) }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`webhook ${res.status}`);
      },
    });
  }

  if (env.RESEND_API_KEY && env.LEAD_EMAIL_TO) {
    list.push({
      name: "email",
      async send(lead) {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${env.RESEND_API_KEY}` },
          body: JSON.stringify({
            from: env.LEAD_EMAIL_FROM ?? "Boya Ustanız <form@boyaustaniz.com>",
            to: env.LEAD_EMAIL_TO!.split(",").map((s) => s.trim()),
            subject: `Keşif talebi: ${lead.name} (${lead.ref})`,
            text: readable(lead),
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`resend ${res.status}`);
      },
    });
  }

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    list.push({
      name: "telegram",
      async send(lead) {
        const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: readable(lead) }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(`telegram ${res.status}`);
      },
    });
  }

  return list;
}

/**
 * Talebi tanımlı tüm kanallara iletir. En az biri başarılıysa true döner.
 * Hiç kanal tanımlı değilse geliştirme ortamında konsola yazar ve true döner;
 * üretimde false döner ki müşteri "gönderildi" sanıp talebi kaybetmesin.
 */
export async function deliverLead(lead: LeadRecord): Promise<boolean> {
  const list = channels();
  if (list.length === 0) {
    if (process.env.NODE_ENV !== "production" || process.env.LEAD_DEV_LOG === "1") {
      console.info(`[lead] (kanal tanımlı değil, yalnızca günlüğe yazıldı)\n${readable(lead)}`);
      return true;
    }
    console.error("[lead] Hiçbir teslim kanalı tanımlı değil (LEAD_WEBHOOK_URL / RESEND_API_KEY / TELEGRAM_BOT_TOKEN).");
    return false;
  }
  const results = await Promise.allSettled(list.map((c) => c.send(lead)));
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[lead] ${list[i].name} kanalı başarısız:`, r.reason);
  });
  return results.some((r) => r.status === "fulfilled");
}

export function leadWhatsappText(lead: Pick<Lead, "name" | "phone" | "service" | "district" | "estimate" | "note">): string {
  const service = lead.service ? getCatalogService(lead.service)?.name : undefined;
  const district = lead.district ? districtNames.find((d) => d.slug === lead.district)?.name : undefined;
  return [
    "Merhaba, ücretsiz keşif randevusu almak istiyorum.",
    `Ad: ${lead.name}`,
    `Telefon: ${lead.phone}`,
    service ? `Hizmet: ${service}` : null,
    district ? `İlçe: ${district}` : null,
    lead.estimate ? `Tahmin: ${lead.estimate}` : null,
    lead.note ? `Not: ${lead.note}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}
