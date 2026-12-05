import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3200);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

/**
 * Uçtan uca testler production derlemesine karşı çalışır:
 *   npm run build && npm run test:e2e
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    locale: "tr-TR",
    // Çerez bandı tıklamaları kapatmasın: ziyaretçi daha önce "Reddet" demiş gibi başlar.
    // Bandın kendisi consent.spec.ts'te boş depolamayla test edilir.
    storageState: {
      cookies: [],
      origins: [{ origin: new URL(baseURL).origin, localStorage: [{ name: "bu-consent", value: "denied" }] }],
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npx next start -p ${PORT}`,
        url: baseURL,
        // Testler form talebi gönderir. Sunucuyu Playwright kendisi LEAD_DEV_LOG=1 ile başlatır ki talepler
        // gerçek e-postaya gitmesin. Açık bir sunucuyu kullanmak için E2E_REUSE=1 verin: o sunucu da
        // LEAD_DEV_LOG=1 ile başlatılmış olmalı (scripts/with-server.mjs öyle başlatır).
        reuseExistingServer: process.env.E2E_REUSE === "1",
        timeout: 60_000,
        env: { LEAD_DEV_LOG: "1" },
      },
});
