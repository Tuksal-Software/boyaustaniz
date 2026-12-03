#!/usr/bin/env node
/**
 * Production sunucusunu (next start) başlatır, hazır olunca verilen komutları sırayla çalıştırır, sonra kapatır.
 *   node scripts/with-server.mjs "npm run test:seo" "npm run test:html"
 * Önce `npm run build` gerekir. Port: PORT ortam değişkeni (varsayılan 3200).
 */
import { spawn, execSync } from "node:child_process";

const PORT = process.env.PORT ?? "3200";
const BASE = `http://localhost:${PORT}`;
const cmds = process.argv.slice(2);

async function up() {
  try {
    return (await fetch(BASE + "/robots.txt")).ok;
  } catch {
    return false;
  }
}

let server;
if (!(await up())) {
  server = spawn("npx", ["next", "start", "-p", PORT], { stdio: "ignore", env: { ...process.env, LEAD_DEV_LOG: "1" } });
  for (let i = 0; i < 120 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await up())) {
    server.kill();
    console.error("Sunucu açılmadı");
    process.exit(1);
  }
}
let code = 0;
try {
  for (const c of cmds) execSync(c, { stdio: "inherit", env: { ...process.env, BASE } });
} catch (e) {
  code = e.status ?? 1;
} finally {
  server?.kill();
}
process.exit(code);
