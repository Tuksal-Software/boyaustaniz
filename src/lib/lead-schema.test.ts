import { describe, expect, it } from "vitest";
import { formatPhoneInput, leadSchema, normalizePhone } from "./lead-schema";

describe("normalizePhone", () => {
  it.each([
    ["0535 589 20 71", "0535 589 20 71"],
    ["5355892071", "0535 589 20 71"],
    ["+90 535 589 20 71", "0535 589 20 71"],
    ["90(535)589-20-71", "0535 589 20 71"],
    ["0212 345 67 89", "0212 345 67 89"],
  ])("%s → %s", (input, out) => {
    expect(normalizePhone(input)).toBe(out);
  });

  it.each(["123", "0535 589 20", "1535 589 20 71", "abc", "05355892071999"])("geçersiz: %s", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("formatPhoneInput", () => {
  it("yazarken 0xxx xxx xx xx biçimine sokar", () => {
    expect(formatPhoneInput("053")).toBe("053");
    expect(formatPhoneInput("05355")).toBe("0535 5");
    expect(formatPhoneInput("05355892071")).toBe("0535 589 20 71");
    expect(formatPhoneInput("5355892071")).toBe("0535 589 20 71");
  });
});

describe("leadSchema", () => {
  const valid = {
    name: "Ayşe Yılmaz",
    phone: "0535 589 20 71",
    district: "kadikoy",
    service: "daire-boyama",
    furnished: "esyali",
    when: "hafta-sonu",
    note: "",
    estimate: "",
    consent: "on",
    website: "",
  };

  it("geçerli formu kabul eder ve telefonu normalize eder", () => {
    const r = leadSchema.safeParse({ ...valid, phone: "5355892071" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone).toBe("0535 589 20 71");
  });

  it("KVKK onayı olmadan reddeder", () => {
    const r = leadSchema.safeParse({ ...valid, consent: undefined });
    expect(r.success).toBe(false);
  });

  it("kısa isim ve geçersiz telefonda alan hatası verir", () => {
    const r = leadSchema.safeParse({ ...valid, name: "A", phone: "123" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = r.error.issues.map((i) => i.path[0]);
      expect(fields).toContain("name");
      expect(fields).toContain("phone");
    }
  });

  it("daire / ev boyamada eşyalı mı boş mu seçilmesini ister", () => {
    const r = leadSchema.safeParse({ ...valid, furnished: "" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => i.path[0])).toContain("furnished");
    expect(leadSchema.safeParse({ ...valid, furnished: "bos" }).success).toBe(true);
    expect(leadSchema.safeParse({ ...valid, furnished: "yarim" }).success).toBe(false);
    // diğer hizmetlerde sorulmaz
    expect(leadSchema.safeParse({ ...valid, service: "ofis-boyama", furnished: "" }).success).toBe(true);
  });

  it("bilinmeyen ilçe ve hizmeti reddeder", () => {
    expect(leadSchema.safeParse({ ...valid, district: "atlantis" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, service: "uzay" }).success).toBe(false);
  });

  it("hizmet, ilçe ve uygun zaman zorunlu; yalnızca not isteğe bağlı", () => {
    const r = leadSchema.safeParse({ ...valid, district: "", service: "", when: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = r.error.issues.map((i) => i.path[0]);
      expect(fields).toEqual(expect.arrayContaining(["district", "service", "when"]));
      expect(r.error.issues.find((i) => i.path[0] === "district")?.message).toBe("İlçenizi seçin.");
    }
    expect(leadSchema.safeParse({ ...valid, note: "" }).success).toBe(true);
    const missing = leadSchema.safeParse({ name: "Ayşe", phone: "05355892071", consent: "on" });
    expect(missing.success).toBe(false);
  });
});
