/** Data files for the rule finder (/data/q/N.json) and the listening exercises (/data/practice.json). */
import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { getVerseText } from "../../src/index.js";
import { HAFS_SAKT_SITES } from "../../src/riwayah.js";
import { RECITERS, clip, publish } from "./clips.mts";
import { annsIn, parseRef, phrase, verse, wordCount, esc } from "./quran.mts";
import { RULE_PAGE, type Lang } from "./pages.mts";
import { PACKS, href } from "./langs.mts";

type Surahs = Array<[string, string, number[]]>;
/** [set, wanted rules, "not this" rules]: an exercise plays one of each */
export const SETS: Array<{ id: string; yes: string[]; no: string[]; stop?: boolean }> = [
  { id: "ghunnah", yes: ["ghunnah-mushaddadah"], no: [] },
  { id: "ikhfa", yes: ["ikhfa-haqiqi"], no: ["izhar-halqi"] },
  { id: "idgham", yes: ["idgham-bighunnah"], no: ["idgham-bila-ghunnah"] },
  { id: "iqlab", yes: ["iqlab"], no: ["izhar-halqi"] },
  { id: "madd", yes: ["madd-muttasil"], no: ["madd-tabii"] },
  { id: "ra", yes: ["ra-tafkhim"], no: ["ra-tarqiq"] },
];
const PRACTICE = RECITERS.slice(0, 3), refs = new WeakMap<object, any>();
const HUM = /^(ghunnah|idgham-bighunnah|ikhfa|iqlab|idgham-shafawi)/;

export function buildData(OUT: string, surahs: Surahs) {
  mkdirSync(`${OUT}/data/q`, { recursive: true });
  const times: Record<string, Array<[number, number]>> = JSON.parse(readFileSync("site/learn/data/husary-ayat.json", "utf8"));
  surahs.forEach((x, i) => {
    const s = i + 1, q: string[] = [], k: Record<number, number[]> = {};
    for (let a = 1; a <= x[2].length; a++) { const t = getVerseText(s, a), off = a === 1 && s !== 1 && s !== 9 ? 4 : 0; q.push(t.split(" ").slice(off).join(" ")); const z = HAFS_SAKT_SITES.filter((y) => y.surah === s && y.ayah === a).map((y) => y.afterWord - off); if (z.length) k[a] = z; }
    writeFileSync(`${OUT}/data/q/${s}.json`, JSON.stringify({ q, t: times[s], u: RECITERS[0]!.url.replace("{n}", String(s)), ...(Object.keys(k).length ? { k } : {}) }));
  });
  // exercises: short ayat only, every item found by the engine and timed for at least two reciters
  const sets: any = {};
  for (const set of SETS) {
    const yes: any[] = [], no: any[] = [], find: any[] = [], seen = new Set<string>();
    for (let s = 114; s >= 78; s--) for (let a = 1; a <= surahs[s - 1]![2].length; a++) {
      const n = wordCount(s, a); if (n > 9) continue;
      const v = verse(s, a), hit = (rules: string[], stop: boolean) => annsIn(parseRef(`${s}:${a}`), rules, stop);
      const span = (x: any): [number, number] => { const ws = v.words.filter((w) => w.start < x.range[1] && w.end > x.range[0]).map((w) => w.index - v.off + 1); return [ws[0]!, ws.at(-1)!]; };
      const add = (rules: string[], to: any[], quiet: boolean) => {
        for (const x of hit(rules, false)) {
          const [w1, w2] = span(x); if (w2 === n) continue; // a word he stops on follows other rules
          const r = parseRef(`${s}:${a}`, `${w1}-${w2}`), here = annsIn(r);
          if (quiet && here.some((y) => HUM.test(y.rule))) continue;
          if (set.id === "ra" && here.some((y) => (rules === set.yes ? set.no : set.yes).includes(y.rule))) continue;
          if (set.id === "madd" && here.filter((y) => /^madd/.test(y.rule)).some((y) => !rules.includes(y.rule))) continue;
          const html = phrase(r, [x.rule]); if (seen.has(html)) continue;
          const cl: any = {}; for (const rc of PRACTICE) { const c = clip(rc.id, r); if (c) cl[rc.id] = c.slice(0, 2); }
          if (Object.keys(cl).length < 2) continue;
          seen.add(html); const item = [s, a, html, cl, x.rule]; refs.set(item, r); to.push(item);
        }
      };
      add(set.yes, yes, false);
      if (set.no.length) add(set.no, no, set.id !== "ra" && set.id !== "madd");
      else for (let w = 1; w < n; w++) { // words with no held hum at all
        const r = parseRef(`${s}:${a}`, String(w)); const prev = annsIn(parseRef(`${s}:${a}`)).some((x) => HUM.test(x.rule) && (() => { const [p, q] = span(x); return p <= w && q >= w; })());
        if (prev || annsIn(r, ["madd-muttasil", "madd-munfasil"]).length || !/[نم]/.test(v.text)) continue;
        const html = esc([...v.text].slice(v.words[w - 1 + v.off]!.start, v.words[w - 1 + v.off]!.end).join("")); if (seen.has(html) || !/[نم]/.test(html)) continue;
        const cl: any = {}; for (const rc of PRACTICE) { const c = clip(rc.id, r); if (c) cl[rc.id] = c.slice(0, 2); }
        if (Object.keys(cl).length < 2) continue;
        seen.add(html); const item = [s, a, html, cl, ""]; refs.set(item, r); no.push(item);
      }
      const H = hit(set.yes, false).map(span); // word indexes that carry the rule
      if (H.length && n >= 3 && n <= 7) find.push([s, a, [...v.text].slice(v.words[v.off]!.start).join("").split(" "), H, phrase(parseRef(`${s}:${a}`), set.yes)]);
    }
    const min = process.argv.includes("--heard") ? 6 : 8;
    if (yes.length < min || no.length < min || find.length < 5) throw new Error(`exercise ${set.id}: only ${yes.length}/${no.length}/${find.length}`);
    const y = yes.slice(0, 16), z = no.slice(0, 16);
    for (const item of [...y, ...z]) for (const rc of Object.keys(item[3])) publish(rc, refs.get(item));
    sets[set.id] = { yes: y, no: z, find: find.slice(0, 16) };
  }
  writeFileSync(`${OUT}/data/practice.json`, JSON.stringify(sets));
}
const NAMES: Record<string, string[]> = JSON.parse(readFileSync("site/learn/data/surah-names.json", "utf8"));
export const surahName = (lang: Lang, surahs: Surahs, i: number) => NAMES[lang]?.[i] ?? surahs[i]![PACKS[lang]!.names === "ar" ? 1 : 0];
export function partVars(k: string, lang: Lang, surahs: Surahs): string {
  if (k === "surahs") return JSON.stringify(surahs.map((x, i) => [surahName(lang, surahs, i), x[2].length]));
  if (k === "pages") return JSON.stringify(Object.fromEntries(Object.entries(RULE_PAGE).map(([r, p]) => [r, href(lang, p)])));
  if (k === "rules") return JSON.stringify(PACKS[lang]!.rules);
  if (k.startsWith("href:")) return href(lang, k.slice(5));
  throw new Error(`unknown part variable ${k}`);
}
