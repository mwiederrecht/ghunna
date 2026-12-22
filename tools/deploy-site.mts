/**
 * Deploy the site. By default this can only reach the PREVIEW:
 *
 *   npx tsx tools/deploy-site.mts            build with noindex, deploy to the preview project
 *   npx tsx tools/deploy-site.mts --build-only
 *
 * The preview is its own Cloudflare Pages project (ghunna-preview.pages.dev), so
 * it has no connection to ghunna.com. Putting ghunna.com live needs both the flag
 * and the variable, on purpose, and Melissa's yes:
 *
 *   GHUNNA_LIVE=ghunna.com npx tsx tools/deploy-site.mts --live
 *
 * The Cloudflare token is read from CLOUDFLARE_API_TOKEN (1Password, vault AGENTS).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ACCOUNT = "23c4ed86016680e63c6c038a14a9806b";
const LIVE = process.argv.includes("--live");
if (LIVE && process.env.GHUNNA_LIVE !== "ghunna.com") { console.error("Refused: --live also needs GHUNNA_LIVE=ghunna.com"); process.exit(1); }
const PROJECT = LIVE ? "ghunna" : "ghunna-preview";
const BASE = LIVE ? "https://ghunna.com" : "https://ghunna-preview.pages.dev";
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: "inherit", env: { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT } });

run("npx", ["tsx", "tools/learn/build.mts", "--deploy", ...(LIVE ? ["--strict"] : ["--preview"]), ...(!LIVE && process.argv.includes("--heard") ? ["--heard"] : [])]);

run("node", ["tools/learn/og.mjs"]); // the sharing pictures; needs a browser

// house rule: no em dashes anywhere a visitor can read
const bad: string[] = [];
const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(html|js|svg|json)$/.test(f) && readFileSync(p, "utf8").includes("\u2014")) bad.push(p); } };
walk("site/public");
if (bad.length) { console.error("em dash in:", bad.slice(0, 20).join(", ")); process.exit(1); }
if (process.argv.includes("--build-only")) process.exit(0);

const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!TOKEN) { console.error("CLOUDFLARE_API_TOKEN is not set"); process.exit(1); }
if (!LIVE) {
  const api = (path: string, init: RequestInit = {}) => fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/pages/projects${path}`, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" } }).then((r) => r.json() as Promise<any>);
  if (!(await api(`/${PROJECT}`)).success) {
    const made = await api("", { method: "POST", body: JSON.stringify({ name: PROJECT, production_branch: "main" }) });
    if (!made.success) throw new Error(JSON.stringify(made.errors));
    console.log("preview project created");
  }
}
run("npx", ["-y", "wrangler@4", "pages", "deploy", "site/public", "--project-name", PROJECT, "--branch", "main", "--commit-dirty=true"]);

let failed = 0;
for (const path of ["/", "/ar/", "/developers/", "/start", "/ar/residue", "/sitemap.xml"]) {
  let status = 0, robots = "";
  for (let i = 0; i < 6; i++) { try { const r = await fetch(BASE + path, { cache: "no-store" }); status = r.status; robots = r.headers.get("x-robots-tag") ?? ""; if (r.ok) break; } catch { /* first deploy: DNS */ } await new Promise((r) => setTimeout(r, 4000)); }
  const ok = status === 200 && (LIVE ? !robots.includes("noindex") : robots.includes("noindex"));
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", path, status, robots);
}
if (failed) process.exit(1);
console.log(BASE);
