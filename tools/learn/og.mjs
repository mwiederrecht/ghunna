/**
 * The picture that shows when a page is sent to somebody: a small chart with the page's title, the
 * letters of the rule and one coloured example. Made from site/og-cards.json after a build, straight
 * into site/public/og/. Not kept in git.
 *   PUPPETEER_FROM=<folder with puppeteer-core> CHROME=<browser> node tools/learn/og.mjs [only this language]
 */
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const puppeteer = createRequire((process.env.PUPPETEER_FROM ?? process.cwd()) + "/x.js")("puppeteer-core");
const { css, cards } = JSON.parse(readFileSync("site/og-cards.json", "utf8")), P = "site/public";
const html = (c) => `<!doctype html><html lang="${c.lang}" dir="${c.dir}"><meta charset="utf-8"><style>${css}
html,body{width:1200px;height:630px;margin:0;overflow:hidden}body{display:flex;flex-direction:column;justify-content:space-between;padding:52px 70px 46px;border-bottom:14px solid var(--ghunnah);font-size:30px;line-height:1.4}
h1{font-size:${c.title.length > 34 ? 62 : 76}px;margin:0;line-height:1.16;max-width:none}[dir=rtl] h1{line-height:1.4}.l{display:flex;flex-wrap:wrap;gap:11px;margin-top:16px;direction:rtl;justify-content:${c.dir === "rtl" ? "flex-start" : "flex-end"}}
.l span{font:600 ${c.letters.length > 8 ? 34 : 50}px/1 "IBM Plex Sans Arabic";background:var(--leaf);border:2px solid var(--line);border-radius:14px;min-width:${c.letters.length > 8 ? 58 : 84}px;padding:10px 4px 16px;text-align:center}
.x{font-family:var(--quran);font-size:${c.n > 40 ? 62 : 88}px;line-height:1.9;margin:0;text-align:center;white-space:nowrap}.x b{font-weight:400}.b{color:var(--muted);margin:0;max-width:33em}
.f{display:flex;justify-content:space-between;align-items:baseline;font:700 34px/1.3 var(--disp);direction:ltr}.f i{font:400 40px/1 var(--quran);color:var(--ghunnah)}</style>
<div><h1>${c.title}</h1>${c.letters.length || c.q ? "" : `<p class="b" style="font-size:38px;margin-top:26px">${c.blurb}</p>`}</div>${c.letters.length ? `<div class="l">${c.letters.map((x) => `<span>${x}</span>`).join("")}</div>` : ""}${c.q ? `<p class="x" lang="ar" dir="rtl">${c.q}</p>` : ""}<div class="f"><span>ghunna.com</span><i lang="ar">غُنَّة</i></div></html>`;
const srv = createServer((q, r) => {
  const m = q.url.match(/^\/card\/(\d+)$/);
  if (m) { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(html(cards[+m[1]])); }
  const f = P + q.url; if (/\.\./.test(q.url) || !existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.end(readFileSync(f));
}).listen(0, "127.0.0.1", async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--mute-audio"] });
  const g = await b.newPage(); await g.setViewport({ width: 1200, height: 630 }); await g.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  mkdirSync(`${P}/og`, { recursive: true }); if (process.env.OG_CACHE) mkdirSync(process.env.OG_CACHE, { recursive: true }); let n = 0; const wide = [];
  for (let i = 0; i < cards.length; i++) {
    if (process.argv[2] && cards[i].lang !== process.argv[2]) continue;
    // OG_CACHE=<folder>: a picture whose page has not changed is not drawn again
    const out = `${P}/og/${cards[i].f}.jpg`, kept = process.env.OG_CACHE && `${process.env.OG_CACHE}/${createHash("sha256").update(html(cards[i])).digest("hex").slice(0, 24)}.jpg`;
    if (kept && existsSync(kept)) { copyFileSync(kept, out); n++; continue; }
    await g.goto(`http://127.0.0.1:${srv.address().port}/card/${i}`, { waitUntil: "load" }); await g.evaluate(() => document.fonts.ready);
    const over = await g.evaluate(() => { const x = document.querySelector(".x"); if (x) { let s = parseFloat(getComputedStyle(x).fontSize); while (x.scrollWidth > x.clientWidth && s > 30) x.style.fontSize = (s -= 3) + "px"; } return document.body.scrollHeight > 644 || (x && x.scrollWidth > x.clientWidth); });
    if (over) wide.push(cards[i].f);
    await g.screenshot({ path: `${P}/og/${cards[i].f}.jpg`, type: "jpeg", quality: 82 }); n++; if (kept && !over) copyFileSync(out, kept);
  }
  await b.close(); srv.close(); console.log(`${n} sharing pictures${wide.length ? "; too full: " + wide.join(", ") : ""}`); if (wide.length) process.exitCode = 1;
});
