/**
 * Build the whole site: the learning site at / and /ar/, and the library's
 * documentation under /developers/ (tools/build-site.mts).
 *
 *   npx tsx tools/learn/build.mts            -> site/public (production pages)
 *   npx tsx tools/learn/build.mts --preview  -> the same, marked noindex
 *
 * The build stops if a verse reference is wrong, if the engine does not derive a
 * rule an example claims, if a source is missing, or if a link goes nowhere.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { buildSync } from "esbuild";
import { esc, parseRef, phrase, plain, translit, annsIn } from "./quran.mts";
import { clip, RECITERS, OTHER, otherClip, readings, saveClips, publish, unchecked } from "./clips.mts";
import { diagram, lengths } from "./diagrams.mts";
import { GROUPS, PAGES, RULE_PAGE, href, type Lang, type Page } from "./pages.mts";
import { TEXT } from "./text.mts";
import { buildData, partVars } from "./data.mts";
import { buildDevelopers } from "../build-site.mts";

const SITE = "https://ghunna.com", OUT = "site/public", SRC = "site/learn";
const PREVIEW = process.argv.includes("--preview");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const surahs: Array<[string, string, number[]]> = JSON.parse(readFileSync(`${SRC}/data/surahs.json`, "utf8"));
const sources: Record<string, { en: string; ar: string; url?: string }> = JSON.parse(readFileSync(`${SRC}/data/sources.json`, "utf8"));
const arNum = (n: number | string) => String(n).replace(/\d/g, (d) => String.fromCharCode(0x660 + Number(d)));

const poems: Record<string, Map<number, string>> = {};
for (const p of ["tuhfah", "jazariyyah"]) {
  poems[p] = new Map();
  for (const l of readFileSync(`docs/sources/${p}.md`, "utf8").split(/\r?\n/)) {
    const m = l.match(/^(\d+)\. (.+)$/); if (m) poems[p]!.set(Number(m[1]), m[2]!.replace(/ـ/g, "").replace(/\s+/g, " "));
  }
}
const POEM = { tuhfah: { en: "Tuhfat al-Atfal", ar: "تحفة الأطفال" }, jazariyyah: { en: "al-Muqaddimah al-Jazariyyah", ar: "المقدمة الجزرية" } } as const;

// ---------- assets ----------
mkdirSync(`${OUT}/a`, { recursive: true });
const hashed = (name: string, body: string | Uint8Array) => {
  const h = createHash("sha256").update(body).digest("hex").slice(0, 8), f = name.replace(/(\.\w+)$/, `.${h}$1`);
  writeFileSync(`${OUT}/a/${f}`, body); return `/a/${f}`;
};
cpSync("site/assets/fonts", `${OUT}/fonts`, { recursive: true });
const css = buildSync({ entryPoints: [`${SRC}/assets/learn.css`], bundle: true, minify: true, write: false, external: ["/fonts/*"] }).outputFiles[0]!.text;
const js: Record<string, string> = {};
for (const f of readdirSync(`${SRC}/assets`).filter((f) => /\.(ts|js)$/.test(f)))
  js[f.replace(/\.\w+$/, "")] = hashed(f.replace(/\.ts$/, ".js"), buildSync({ entryPoints: [`${SRC}/assets/${f}`], bundle: true, minify: true, format: "esm", target: "es2020", write: false }).outputFiles[0]!.text);
if (existsSync(`${SRC}/static`)) cpSync(`${SRC}/static`, OUT, { recursive: true });

// ---------- content ----------
interface Doc { page: Page; meta: Record<string, string>; body: string }
const docs: Record<Lang, Map<string, Doc>> = { en: new Map(), ar: new Map() };
for (const lang of ["en", "ar"] as Lang[]) for (const page of PAGES) {
  const f = `${SRC}/content/${lang}/${page.id}.html`;
  if (!existsSync(f)) continue;
  const raw = readFileSync(f, "utf8").replace(/\r/g, "");
  const m = raw.match(/^<!--\n([\s\S]*?)\n-->\n/);
  if (!m) throw new Error(`${f}: no front matter`);
  const meta = Object.fromEntries(m[1]!.split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  for (const k of ["title", "desc", "blurb"]) if (!meta[k]) throw new Error(`${f}: no ${k}`);
  docs[lang].set(page.id, { page, meta, body: raw.slice(m[0].length) });
}
const attrs = (s: string) => Object.fromEntries([...s.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1]!, m[2] ?? ""]));
let examples = 0;

function render(lang: Lang, doc: Doc): string {
  const T = TEXT[lang], id = doc.page.id, where = `${lang}/${id}`;
  const clips: Record<string, any> = {}, notes: string[] = [], noteIx = new Map<string, number>(), scripts = new Set<string>(), others = new Set<string>();
  const num = (n: number | string) => (lang === "ar" ? arNum(n) : String(n));
  const link = (p: string, hash = "") => {
    const pg = PAGES.find((x) => x.id === p);
    if (!pg) throw new Error(`${where}: link to unknown page ${p}`);
    if (!docs[lang].has(p)) { missing.add(`${where} -> ${p}`); }
    return href(lang, pg.slug) + (hash ? "#" + hash : "");
  };
  const refName = (s: number, a: number) => `${lang === "ar" ? surahs[s - 1]![1] : surahs[s - 1]![0]} ${num(s)}:${num(a)}`;
  const mushaf = (s: number, a: number) => `https://mushaftajweed.com/${lang === "ar" ? "ar/" : ""}#p${surahs[s - 1]![2][a - 1]}`;
  const note = (sid: string): string => {
    if (sid.startsWith("?")) { todo.add(`${where} ${sid}`); return ""; } // a source still to be found: fails --strict
    let html: string, m = sid.match(/^(tuhfah|jazariyyah):([\d,-]+)$/);
    if (m) html = `${POEM[m[1] as "tuhfah"][lang]}, ${T.line} ${num(m[2]!)} (<a href="${lang === "en" ? "" : "/ar"}/developers/sources#${m[1]}">${T.fullPoem}</a>)`;
    else { const s = sources[sid]; if (!s) throw new Error(`${where}: unknown source ${sid}`); html = s.url ? `${s[lang]} <a href="${s.url}" rel="noopener">${T.read}</a>` : s[lang]; }
    if (!noteIx.has(html)) { notes.push(html); noteIx.set(html, notes.length); }
    const n = noteIx.get(html)!;
    return `<sup class="fn"><a href="#s${n}" aria-label="${T.source} ${num(n)}">${num(n)}</a></sup>`;
  };
  // a source for a whole table or list belongs at its end, not at the start of the next paragraph
  let b = doc.body.replace(/(<\/(?:td|li)>(?:<\/tr><\/tbody><\/table><\/div>|\s*<\/tr>\s*<\/tbody><\/table><\/div>|\s*<\/ul>)\s*(?:<div class="dgs">.*?<\/div>\s*)?)<p>(<x-s id="[^"]+"\/>) /g, (_, end: string, src: string) => end.replace(/(<\/(?:td|li)>)/, src + "$1") + "<p>");
  const err = (e: unknown) => { throw new Error(`${where}: ${(e as Error).message}`); };

  b = b.replace(/<x-ex ([^>]*?)>([\s\S]*?)<\/x-ex>/g, (_, a: string, inner: string) => {
    try {
      const o = attrs(a), r = parseRef(o.v!, o.w), rules = (o.rule ?? "").split(",").filter(Boolean), stop = "stop" in o;
      if (!rules.length && !("free" in o)) throw new Error(`example ${o.v} names no rule`);
      examples++;
      const k = `e${Object.keys(clips).length + 1}`, cl: Record<string, number[]> = {};
      for (const rec of RECITERS) { const c = clip(rec.id, r); if (c) { cl[rec.id] = c; publish(rec.id, r); } }
      if (!Object.keys(cl).length) throw new Error(`no recording for ${o.v} ${o.w ?? ""}`);
      clips[k] = [r.s, cl]; scripts.add("player");
      const full = r.w1 === 1 && r.w2 === parseRef(o.v!).w2;
      if ("mini" in o) return `<figure class="ex mini" data-ex="${k}"><button class="play" type="button" data-act="play" aria-label="${T.play}"><span class="ic" aria-hidden="true"></span></button><p class="q" lang="ar" dir="rtl">${phrase(r, rules, stop, "all" in o)}</p><figcaption>${inner.trim()} <a class="ref" href="${mushaf(r.s, r.a)}">${num(r.s)}:${num(r.a)}</a></figcaption><p class="msg" role="status"></p></figure>`;
      return `<figure class="ex" data-ex="${k}"><p class="q" lang="ar" dir="rtl">${phrase(r, rules, stop, "all" in o)}</p>${lang === "en" ? `<p class="tr" lang="ar-Latn">${translit(r, stop)}</p>` : ""}<figcaption>${inner.trim()}</figcaption>
<div class="ctl"><button class="play" type="button" data-act="play"><span class="ic" aria-hidden="true"></span><span class="lbl">${T.play}</span></button><button type="button" data-act="slow" aria-pressed="false">${T.slow}</button><button type="button" data-act="loop" aria-pressed="false">${T.loop}</button>${full ? "" : `<button type="button" data-act="ayah">${T.ayah}</button>`}<button type="button" data-act="rec" class="rec"><span class="rname">${lang === "ar" ? RECITERS[0]!.ar : RECITERS[0]!.en}</span><span class="vh">${T.change}</span></button><a class="ref" href="${mushaf(r.s, r.a)}">${refName(r.s, r.a)}</a></div><p class="msg" role="status"></p></figure>`;
    } catch (e) { return err(e) as never; }
  });
  // another recitation: its own printed text (drawn from the King Fahd Complex file and font) and its own recording
  const picture = (k: string, big = false) => { const p = readings.phrases[k]; if (!p) throw new Error(`no text ${k}`); const f = hashed(`r-${k.replace(/[^a-z0-9]+/g, "-")}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${p.b.join(" ")}"><path d="${p.d}"/></svg>`); return `<span class="rd${big ? " big" : ""}" role="img" lang="ar" dir="rtl" aria-label="${p.t}" style="--m:url(${f});width:${(p.b[2]! / p.u).toFixed(2)}em;height:${(p.b[3]! / p.u).toFixed(2)}em"></span>`; };
  b = b.replace(/<x-au ([^>]*?)>([\s\S]*?)<\/x-au>/g, (_, a: string, inner: string) => {
    try {
      const o = attrs(a), c = otherClip(o.r!, o.v!), k = `e${Object.keys(clips).length + 1}`; if (!c) return `<figure class="ex mini"><span></span><p class="q">${picture(`${o.r}/${o.v}/${o.w}`)}</p><figcaption>${inner.trim()}</figcaption></figure>`;
      clips[k] = [Number(o.v!.split(":")[0]), { [o.r!]: c }]; scripts.add("player"); others.add(o.r!);
      return `<figure class="ex mini" data-ex="${k}"><button class="play" type="button" data-act="play" aria-label="${T.play}"><span class="ic" aria-hidden="true"></span></button><p class="q">${picture(`${o.r}/${o.v}/${o.w}`)}</p><figcaption>${inner.trim()}</figcaption><p class="msg" role="status"></p></figure>`;
    } catch (e) { return err(e) as never; }
  });
  b = b.replace(/<x-rd k="([^"]+)"\s*\/>/g, (_, k: string) => { try { return picture(k); } catch (e) { return err(e) as never; } });
  b = b.replace(/<x-q ([^>]*?)\/>/g, (_, a: string) => {
    try { const o = attrs(a), r = parseRef(o.v!, o.w); return `<span class="qi" lang="ar" dir="rtl">${phrase(r, (o.rule ?? "").split(",").filter(Boolean), "stop" in o, "all" in o)}</span>${"noref" in o ? "" : ` <a class="qr" href="${mushaf(r.s, r.a)}">${num(r.s)}:${num(r.a)}</a>`}`; } catch (e) { return err(e) as never; }
  });
  b = b.replace(/<x-tr ([^>]*?)\/>/g, (_, a: string) => { const o = attrs(a); return `<i lang="ar-Latn">${translit(parseRef(o.v!, o.w), "stop" in o)}</i>`; });
  b = b.replace(/<x-poem ([^>]*?)\/>/g, (_, a: string) => {
    const o = attrs(a), p = o.t as "tuhfah";
    return `<blockquote class="poem" lang="ar" dir="rtl">${o.n!.split(",").map((n) => { const l = poems[p]!.get(Number(n)); if (!l) throw new Error(`${where}: no line ${p}:${n}`); const [x, y] = l.split(/\s*\*\*\*\s*/); return `<p><span>${x}</span> <span>${y ?? ""}</span></p>`; }).join("")}<footer dir="${lang === "ar" ? "rtl" : "ltr"}" lang="${lang}">${POEM[p][lang]}, ${T.line} ${num(o.n!)}</footer></blockquote>`;
  });
  b = b.replace(/<x-dg name="(\w+)">([\s\S]*?)<\/x-dg>/g, (_, n: string, cap: string) => `<figure class="dgf">${diagram(n, esc(cap.replace(/<[^>]+>/g, "").trim()), T.dg, lang === "ar")}<figcaption>${cap.trim()}</figcaption></figure>`);
  b = b.replace(/<x-len>([\s\S]*?)<\/x-len>/g, (_, rows: string) => lengths(rows.trim().split("\n").map((l) => { const [n, fam, label, nt] = l.split("|").map((x) => x.trim()); const q = n!.split("-").map(Number); return { n: q.length > 1 ? [q[0]!, q[1]!] : q[0]!, fam: fam!, label: label!, note: nt }; }), T.counts, num));
  b = b.replace(/<x-cards p="([^"]+)"\s*\/>/g, (_, p: string) => `<ul class="cards">${p.split(",").map((x) => { const d = docs[lang].get(x.trim()), pg = PAGES.find((q) => q.id === x.trim()); if (!pg) throw new Error(`${where}: card ${x}`); if (!d) missing.add(`${where} -> ${x}`); return d ? `<li><a href="${link(x.trim())}"><b>${pg[lang]}</b><span>${d.meta.blurb}</span></a></li>` : `<li class="soon"><b>${pg[lang]}</b><span>${T.soon}</span></li>`; }).join("")}</ul>`);
  b = b.replace(/<x-part name="([\w-]+)"\s*\/>/g, (_, n: string) => {
    let part = readFileSync(`${SRC}/parts/${n}.${lang}.html`, "utf8");
    part = part.replace(/\{\{(\w+)\}\}/g, (_, k: string) => partVars(k, lang, surahs));
    for (const m of part.matchAll(/data-script="([\w-]+)"/g)) scripts.add(m[1]!);
    return part;
  });
  b = b.replace(/<x-a>([\s\S]*?)<\/x-a>/g, (_, t: string) => (lang === "ar" ? t : `<span class="ar${t.length < 14 ? " nb" : ""}" lang="ar" dir="rtl">${t}</span>`));
  b = b.replace(/<x-l p="([\w-]+)(?:#([\w-]+))?">([\s\S]*?)<\/x-l>/g, (_, p: string, h: string, t: string) => { const u = link(p, h); return docs[lang].has(p) ? `<a href="${u}">${t}</a>` : t; });
  b = b.replace(/\s*<x-s id="([^"]+)"\s*\/>/g, (_, s: string) => s.split(/\s*;\s*/).map(note).join(""));
  const left = b.match(/<x-[a-z]+[^>]*>/); if (left) throw new Error(`${where}: unhandled ${left[0]}`);

  // headings get ids; the list of them is the page's own contents
  const toc: Array<[string, string]> = [];
  b = b.replace(/<h2(?: id="([\w-]+)")?>([\s\S]*?)<\/h2>/g, (_, hid: string | undefined, t: string) => {
    const h = hid ?? (lang === "en" ? t.replace(/<[^>]+>/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : `p${toc.length + 1}`);
    toc.push([h, t.replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<[^>]+>/g, "")]); return `<h2 id="${h}">${t}</h2>`;
  });
  const tocHtml = toc.length > 2 ? `<nav class="toc" aria-label="${T.onPage}"><b>${T.onPage}</b><ul>${toc.map(([h, t]) => `<li><a href="#${h}">${t}</a></li>`).join("")}</ul></nav>` : "";
  b = b.replace("<!--toc-->", tocHtml);

  const g = GROUPS[doc.page.group]!, hub = PAGES.find((p) => p.slug === g.hub)!;
  const trail: Array<[string, string]> = id === "home" ? [] : [[T.home, href(lang, "")], ...(hub.id !== id && docs[lang].has(hub.id) && doc.page.group !== "ghunnah" && doc.page.group !== "about" ? [[g[lang], href(lang, hub.slug)] as [string, string]] : []), [doc.page[lang], href(lang, doc.page.slug)]];
  const url = SITE + href(lang, doc.page.slug), other: Lang = lang === "en" ? "ar" : "en", hasOther = docs[other].has(id);
  const ld: any[] = [];
  if (trail.length) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + u })) });
  else ld.push({ "@context": "https://schema.org", "@type": "WebSite", name: "ghunna", alternateName: lang === "en" ? "ghunna: learn tajweed" : "غنة", url: SITE + "/" });
  const nav = (Object.entries(GROUPS)).filter(([k]) => k !== "about").map(([k, x]) => !docs[lang].has(PAGES.find((p) => p.slug === x.hub)!.id) ? `<span class="soon">${x[lang]}</span>` : `<a href="${href(lang, x.hub)}"${doc.page.group === k ? ' aria-current="true"' : ""}>${x[lang]}</a>`).join("");
  const og = `${SITE}/og/${lang}-${id}.jpg`;
  const next = (doc.meta.next ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const nextHtml = next.length ? `<nav class="next" aria-label="${T.next}"><h2>${T.next}</h2><ul class="cards">${next.filter((n) => link(n) && docs[lang].has(n)).map((n) => `<li><a href="${link(n)}"><b>${PAGES.find((p) => p.id === n)![lang]}</b><span>${docs[lang].get(n)?.meta.blurb ?? ""}</span></a></li>`).join("")}</ul></nav>` : "";
  const pass = ["ghunnah", "rules"].includes(doc.page.group) || id === "charts" ? `<p class="pass noprint"><button type="button" class="btn" data-send="${T.copied}">${T.share}</button> <button type="button" class="btn" data-print>${T.print}</button> <span role="status"></span></p>` : "";
  if (pass) scripts.add("share");
  const srcHtml = notes.length ? `<section class="src"><h2 id="sources">${T.sources}</h2><ol>${notes.map((n, i) => `<li id="s${i + 1}">${n}</li>`).join("")}</ol></section>` : "";
  const data = Object.keys(clips).length || scripts.has("whatrule") || scripts.has("practice") ? `<script type="application/json" id="clips">${JSON.stringify({ r: [...RECITERS, ...OTHER.filter((x) => others.has(x.id))].map((r) => [r.id, r[lang], r.host, r.url]), c: clips, t: T.player })}</script>` : "";
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.meta.title!)}</title>
${id === "404" ? '<meta name="robots" content="noindex">\n' : ""}<meta name="description" content="${esc(doc.meta.desc!)}">
${PREVIEW ? '<meta name="robots" content="noindex, nofollow">\n' : ""}<link rel="canonical" href="${url}">
${hasOther ? `<link rel="alternate" hreflang="${lang}" href="${url}"><link rel="alternate" hreflang="${other}" href="${SITE + href(other, doc.page.slug)}"><link rel="alternate" hreflang="x-default" href="${SITE + href("en", doc.page.slug)}">` : ""}
<meta property="og:type" content="${id === "home" ? "website" : "article"}"><meta property="og:site_name" content="ghunna"><meta property="og:title" content="${esc(doc.meta.title!)}"><meta property="og:description" content="${esc(doc.meta.desc!)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#175f58" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b1220" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/amiri-quran.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/${lang === "ar" ? "cairo" : "atkinson"}.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>
<body class="p-${id}">
<a class="skip" href="#main">${T.skip}</a>
<header class="top"><a class="wm" href="${href(lang, "")}"><span class="wm-ar" lang="ar" aria-hidden="true">غُنَّة</span><span>ghunna</span></a><nav class="main" aria-label="${T.menu}">${nav}</nav><div class="side"><a href="${lang === "en" ? "" : "/ar"}/developers/">${T.dev}</a>${hasOther ? `<a href="${href(other, doc.page.slug)}" lang="${other}" hreflang="${other}">${T.other}</a>` : ""}</div></header>
<main id="main">
${trail.length ? `<nav class="crumb" aria-label="${T.crumb}">${trail.map(([n, u], i) => (i === trail.length - 1 ? `<span aria-current="page">${n}</span>` : `<a href="${u}">${n}</a>`)).join(" <span aria-hidden=\"true\">/</span> ")}</nav>` : ""}
${b}
${pass}
${nextHtml}
${srcHtml}
</main>
<footer class="bot"><p>${T.teacher}</p><p>${T.credit}</p><nav aria-label="${T.footer}"><a href="${link("about")}">${PAGES.find((p) => p.id === "about")![lang]}</a><a href="${link("privacy")}">${PAGES.find((p) => p.id === "privacy")![lang]}</a><a href="${lang === "en" ? "" : "/ar"}/developers/">${T.devLong}</a><a href="https://mushaftajweed.com/${lang === "ar" ? "ar/" : ""}">Mushaf Tajweed</a></nav></footer>
${data}${[...scripts].map((s) => { if (!js[s]) throw new Error(`${where}: no script ${s}`); return `<script type="module" src="${js[s]}"></script>`; }).join("")}
</body>
</html>`;
}
const missing = new Set<string>(), todo = new Set<string>();
const urls: Array<{ u: string; alt?: Array<[string, string]> }> = [];
let n = 0;
for (const lang of ["en", "ar"] as Lang[]) for (const doc of docs[lang].values()) {
  const file = join(OUT, lang === "ar" ? "ar" : "", (doc.page.slug || "index") + ".html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(lang, doc)); n++;
  if (doc.page.id === "404") continue; // served with status 404; never listed
  const both = docs.en.has(doc.page.id) && docs.ar.has(doc.page.id);
  urls.push({ u: SITE + href(lang, doc.page.slug), alt: both ? (["en", "ar"] as Lang[]).map((l) => [l, SITE + href(l, doc.page.slug)]) : undefined });
}

// ---------- data for the rule finder and the exercises ----------
buildData(OUT, surahs);

// ---------- the library's documentation, redirects, sitemap ----------
for (const r of buildDevelopers(OUT, PREVIEW)) urls.push({ u: SITE + r });
const OLD = ["start", "api", "architecture", "rules", "waqf", "sources", "verification", "residue", "assumptions"];
writeFileSync(join(OUT, "_redirects"), ["", "/ar"].flatMap((p) => OLD.flatMap((o) => [`${p}/${o} ${p}/developers/${o} 301`, `${p}/${o}/ ${p}/developers/${o} 301`, `${p}/${o}.html ${p}/developers/${o} 301`])).join("\n") + "\n/ghunnah / 301\n/ghunna / 301\n");
writeFileSync(join(OUT, "_headers"), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n${PREVIEW ? "  X-Robots-Tag: noindex, nofollow\n" : ""}/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/a/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(({ u, alt }) => `<url><loc>${u}</loc>${(alt ?? []).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${n} learning pages, ${examples} checked examples, ${saveClips()} clips${PREVIEW ? ", preview (noindex)" : ""}`);
const open = unchecked();
if (open) { console.log(`clips not yet checked by listening: ${open} (run tools/learn/check-clips.py)`); if (process.argv.includes("--strict") || process.argv.includes("--deploy")) process.exit(1); }
if (missing.size) { console.log(`links to pages not written yet (${missing.size}):`, [...new Set([...missing].map((x) => x.split("-> ")[1]))].join(", ")); if (process.argv.includes("--strict")) process.exit(1); }
if (todo.size) { console.log(`claims without a source yet (${todo.size}):`, [...todo].join("; ")); if (process.argv.includes("--strict")) process.exit(1); }
