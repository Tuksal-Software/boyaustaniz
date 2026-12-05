// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { deliverLead, formSubmitEnabled, leadWhatsappText, type LeadRecord } from "./lead-delivery";

const lead: LeadRecord = {
  ref: "BU-TEST01",
  name: "Test Müşteri",
  phone: "0532 123 45 67",
  service: "daire-boyama",
  furnished: "bos",
  district: "kadikoy",
  when: "hafta-sonu",
  note: "Salon ve iki oda",
  estimate: "",
  consent: "on",
  website: "",
  page: "/ucretsiz-kesif",
  createdAt: "2026-12-05T10:00:00.000Z",
};

const ENV_KEYS = ["NODE_ENV", "LEAD_DEV_LOG", "LEAD_FORMSUBMIT", "LEAD_FORMSUBMIT_TO", "LEAD_WEBHOOK_URL", "RESEND_API_KEY", "TELEGRAM_BOT_TOKEN"];
let saved: Record<string, string | undefined>;

beforeEach(() => {
  saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  for (const k of ENV_KEYS) delete process.env[k];
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("formSubmitEnabled", () => {
  it("üretimde varsayılan açık; testte, geliştirmede ve off ile kapalı", () => {
    expect(formSubmitEnabled({ NODE_ENV: "production" } as NodeJS.ProcessEnv)).toBe(true);
    expect(formSubmitEnabled({ NODE_ENV: "production", LEAD_DEV_LOG: "1" } as NodeJS.ProcessEnv)).toBe(false);
    expect(formSubmitEnabled({ NODE_ENV: "production", LEAD_FORMSUBMIT: "off" } as NodeJS.ProcessEnv)).toBe(false);
    expect(formSubmitEnabled({ NODE_ENV: "development" } as NodeJS.ProcessEnv)).toBe(false);
  });
});

describe("deliverLead", () => {
  it("üretimde ek ayar olmadan talebi site e-postasına iletir", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: "true" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(deliverLead(lead)).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://formsubmit.co/ajax/info.boyaustaniz%40gmail.com");
    const headers = init.headers as Record<string, string>;
    expect(headers.referer).toBe("https://boyaustaniz.com/ucretsiz-kesif");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ Ad: "Test Müşteri", Telefon: "0532 123 45 67", Hizmet: "Daire / Ev Boyama", Daire: "Boş", "İlçe": "Kadıköy" });
    expect(body._subject).toContain("BU-TEST01");
  });

  it("form henüz etkinleştirilmediyse (success=false) başarısız sayar ve talebi günlüğe yazar", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ success: "false", message: "This form needs Activation." }), { status: 200 })),
    );
    await expect(deliverLead(lead)).resolves.toBe(false);
    expect(vi.mocked(console.error).mock.calls.flat().join(" ")).toContain("Test Müşteri");
  });

  it("testlerde (LEAD_DEV_LOG=1) dış servise istek atmaz", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LEAD_DEV_LOG = "1";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(deliverLead(lead)).resolves.toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("leadWhatsappText", () => {
  it("daire durumunu ve hizmeti içerir", () => {
    const text = leadWhatsappText(lead);
    expect(text).toContain("Hizmet: Daire / Ev Boyama");
    expect(text).toContain("Daire: Boş");
  });
});
