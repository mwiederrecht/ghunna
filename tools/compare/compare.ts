/**
 * Compare the engine with the cpfair quran-tajweed annotation set (the
 * reference) over all 6,236 verses. This is the script behind the comparison
 * section of the paper.
 *
 * The reference's indices refer to a 2017 Tanzil text; they are carried onto
 * the bundled text by reference-map.ts. Within a verse and reference
 * category, spans from the two sides are matched greedily by overlap:
 *
 *   exact           identical [start, end)
 *   overlap         same place, different extent
 *   engine-only     no reference span at the place
 *   reference-only  no engine span at the place
 *
 * Four kinds of unmatched span are set aside as differences of annotation
 * scope and reported separately (basmalah, verse-boundary, plain-tabii,
 * fawatih). The report gives agreement both with and without them.
 *
 * Usage: npx tsx tools/compare/compare.ts [--stop] [--verse S:A]
 *   --stop   run the engine as the reference assumes: a stop at each verse
 *            end and a fresh start at each beginning
 * Needs:  node tools/compare/fetch-reference.mjs
 * Writes: reports/compare-continuation.md or reports/compare-stop.md
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadTanzilText, verseKey } from "./corpus.ts";
import { buildVerseIndexMap } from "./reference-map.ts";
import { REFERENCE_STOP_ONLY, TO_REFERENCE, TO_REFERENCE_STOP } from "./rule-map.ts";
import { annotate } from "../../src/engine.ts";
import { HAFS_SAKT_SITES } from "../../src/riwayah.ts";

interface RefAnnotation { rule: string; start: number; end: number }
interface RefVerse { surah: number; ayah: number; annotations: RefAnnotation[] }
interface Span { start: number; end: number }

const args = process.argv.slice(2);
const argOf = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const onlyVerse = argOf("--verse");
const stopMode = args.includes("--stop");
const ruleMap = stopMode ? TO_REFERENCE_STOP : TO_REFERENCE;

const canonical = loadTanzilText("vendor/quran-uthmani-current.txt");
const referenceText = loadTanzilText("vendor/reference/quran-uthmani-2017.txt");
const reference: RefVerse[] = JSON.parse(
  readFileSync("vendor/reference/tajweed.hafs.uthmani-pause-sajdah.json", "utf8")
);

// the basmalah prefix, taken from the corpus (1:1), never retyped
const BASMALAH = canonical.get("1:1")! + " ";
const BASMALAH_CP = [...BASMALAH].length;
// after sūrahs ending in bāʾ the basmalah's bāʾ carries a written shaddah
// (95:1, 97:1): the same prefix with one extra codepoint
const basmalahPrefixLen = (text: string): number => {
  if (text.startsWith(BASMALAH)) return BASMALAH_CP;
  const cps = [...text];
  const si = cps.slice(0, 3).indexOf("ّ");
  if (si >= 0 && cps.slice(0, si).concat(cps.slice(si + 1)).join("").startsWith(BASMALAH))
    return BASMALAH_CP + 1;
  return 0;
};

/** verses that contain the letter names of the openings (fawātiḥ) */
const FAWATIH_VERSES = new Set([
  "2:1", "3:1", "7:1", "10:1", "11:1", "12:1", "13:1", "14:1", "15:1", "19:1",
  "20:1", "26:1", "27:1", "28:1", "29:1", "30:1", "31:1", "32:1", "36:1",
  "38:1", "40:1", "41:1", "42:1", "42:2", "43:1", "44:1", "45:1", "46:1",
  "50:1", "68:1",
]);

const VERDICTS = [
  "exact", "overlap", "engine-only", "reference-only",
  "basmalah", "verse-boundary", "plain-tabii", "fawatih",
] as const;
type Verdict = (typeof VERDICTS)[number];
const SET_ASIDE: readonly Verdict[] = ["basmalah", "verse-boundary", "plain-tabii", "fawatih"];

const stats = new Map<string, Record<Verdict, number>>();
interface Unmatched { key: string; cat: string; side: "engine" | "reference"; start: number; end: number; context: string }
const unmatched: Unmatched[] = [];

const bump = (cat: string, v: Verdict) => {
  const s = stats.get(cat) ?? (Object.fromEntries(VERDICTS.map((x) => [x, 0])) as Record<Verdict, number>);
  s[v]++;
  stats.set(cat, s);
};

for (const v of reference) {
  const key = verseKey(v.surah, v.ayah);
  if (onlyVerse && key !== onlyVerse) continue;
  const text = canonical.get(key)!;
  const map = buildVerseIndexMap(text, referenceText.get(key)!);
  const cps = [...text];
  const context = (s: Span) => cps.slice(Math.max(0, s.start - 3), s.end + 3).join("");

  const refByCat = new Map<string, Span[]>();
  for (const a of v.annotations) {
    if (!stopMode && REFERENCE_STOP_ONLY.has(a.rule)) continue;
    const m = map.mapRange(a.start, a.end);
    if (m.approx) throw new Error(`${key}: reference span ${a.start}..${a.end} maps approximately`);
    const arr = refByCat.get(a.rule) ?? [];
    arr.push({ start: m.start, end: m.end });
    refByCat.set(a.rule, arr);
  }

  // the reference leaves the basmalah prefixed to each first verse unannotated
  const basmalahEnd = v.ayah === 1 && v.surah !== 1 ? basmalahPrefixLen(text) : 0;

  const oursByCat = new Map<string, Span[]>();
  const sakt = HAFS_SAKT_SITES.filter((s) => s.surah === v.surah && s.ayah === v.ayah).map((s) => s.afterWord);
  const run = annotate(text, {
    saktAfterWord: sakt,
    ...(stopMode ? { mode: "stop" as const, startFresh: true } : {}),
  });
  for (const a of run) {
    const cat = ruleMap[a.rule];
    if (cat === undefined) continue; // rule with no counterpart in the reference
    if (cat === "madd_2") {
      // the reference annotates the natural lengthening only on letters the
      // rasm omits (dagger alif, small wāw and yāʾ); ordinary letters are
      // outside its scope
      const first = a.trigger.letters.codePointAt(0)!;
      const omitted = first === 0x0670 || first === 0x06e5 || first === 0x06e6 || first === 0x0640;
      if (!omitted) { bump("madd_2", "plain-tabii"); continue; }
    }
    if (a.range[0] < basmalahEnd) { bump(cat, "basmalah"); continue; }
    const arr = oursByCat.get(cat) ?? [];
    arr.push({ start: a.range[0], end: a.range[1] });
    oursByCat.set(cat, arr);
  }

  const lastWordStart = text.lastIndexOf(" ") + 1;
  for (const cat of new Set([...refByCat.keys(), ...oursByCat.keys()])) {
    const ours = (oursByCat.get(cat) ?? []).slice().sort((a, b) => a.start - b.start);
    const theirs = (refByCat.get(cat) ?? []).slice().sort((a, b) => a.start - b.start);
    const used = new Set<number>();
    for (const o of ours) {
      let best = -1, bestOv = 0;
      for (let i = 0; i < theirs.length; i++) {
        if (used.has(i)) continue;
        const t = theirs[i]!;
        const ov = Math.min(o.end, t.end) - Math.max(o.start, t.start);
        if (ov > bestOv) { bestOv = ov; best = i; }
      }
      if (best >= 0) {
        used.add(best);
        const t = theirs[best]!;
        bump(cat, t.start === o.start && t.end === o.end ? "exact" : "overlap");
      } else if (o.start === basmalahEnd && (cat === "hamzat_wasl" || cat === "ghunnah")) {
        // verse-initial: the reference assumes a fresh start before each verse
        bump(cat, "verse-boundary");
      } else if (cat === "madd_2" && (o.end >= cps.length || cps[o.end] === " ")) {
        // word-final natural lengthening: outside the reference's scope
        bump(cat, "plain-tabii");
      } else if (cat === "madd_2" && o.start >= lastWordStart) {
        // inside the verse-final word: under the reference's assumed stop this
        // is the lengthening before an incidental sukūn
        bump(cat, "verse-boundary");
      } else if (cat === "silent" && cps.slice(o.start, o.end).includes("۠")) {
        // alif silent in continuation (أَنَا۠): the reference never annotates these
        bump(cat, "plain-tabii");
      } else if ((cat === "idghaam_ghunnah" || cat === "ikhfa") && FAWATIH_VERSES.has(key)) {
        // assimilation between the letter names of the openings
        bump(cat, "fawatih");
      } else {
        bump(cat, "engine-only");
        unmatched.push({ key, cat, side: "engine", ...o, context: context(o) });
      }
    }
    for (let i = 0; i < theirs.length; i++) {
      if (used.has(i)) continue;
      const t = theirs[i]!;
      if (t.start >= lastWordStart) {
        // verse-final: produced by the reference's assumed stop
        bump(cat, "verse-boundary");
      } else {
        bump(cat, "reference-only");
        unmatched.push({ key, cat, side: "reference", ...t, context: context(t) });
      }
    }
  }
}

// ---- report ----
const sum = (v: Verdict) => [...stats.values()].reduce((n, s) => n + s[v], 0);
const exact = sum("exact"), overlap = sum("overlap");
const diff = sum("engine-only") + sum("reference-only");
const compared = exact + overlap + diff;
const setAside = SET_ASIDE.reduce((n, v) => n + sum(v), 0);
const pct = (a: number, b: number) => (b === 0 ? "n/a" : ((a / b) * 100).toFixed(2) + "%");

// a place = one verse and one stretch of text; spans from the two sides that
// overlap there (in different categories) are one place counted twice
const places: Unmatched[][] = [];
for (const u of unmatched) {
  const home = places.find((p) => p[0]!.key === u.key && p.some((x) => x.start < u.end && u.start < x.end));
  if (home) home.push(u); else places.push([u]);
}

const lines: string[] = [];
lines.push(`# ghunna and the cpfair annotation set: ${stopMode ? "stop at each verse end, fresh start at each beginning" : "continuation"}`);
lines.push("");
lines.push(`| category | ${VERDICTS.join(" | ")} | agreement |`);
lines.push(`|---|${VERDICTS.map(() => "---").join("|")}|---|`);
for (const [cat, s] of [...stats].sort()) {
  const n = s.exact + s.overlap + s["engine-only"] + s["reference-only"];
  lines.push(`| ${cat} | ${VERDICTS.map((v) => s[v]).join(" | ")} | ${pct(s.exact + s.overlap, n)} |`);
}
lines.push("");
lines.push(`- Spans compared: ${compared}`);
lines.push(`- Matched exactly: ${exact} (${pct(exact, compared)})`);
lines.push(`- Matched with a different extent: ${overlap} (${pct(overlap, compared)})`);
lines.push(`- Unmatched: ${diff}, at ${places.length} places`);
lines.push(`- Agreement, exact or overlapping: ${pct(exact + overlap, compared)}`);
lines.push(`- Set aside as differences of scope: ${setAside} (${SET_ASIDE.map((v) => `${v} ${sum(v)}`).join(", ")})`);
lines.push(`- Agreement if every set-aside span is counted as a disagreement: ${pct(exact + overlap, compared + setAside)}`);
lines.push(`- Categories with no unmatched span: ${[...stats.values()].filter((s) => s["engine-only"] + s["reference-only"] === 0).length} of ${stats.size}`);
lines.push("");
lines.push(`## Every unmatched span, by place`);
lines.push("");
for (const p of places) {
  lines.push(`- ${p[0]!.key} "${p[0]!.context}": ` + p.map((u) => `${u.side} ${u.cat} [${u.start},${u.end})`).join("; "));
}
mkdirSync("reports", { recursive: true });
const outPath = stopMode ? "reports/compare-stop.md" : "reports/compare-continuation.md";
writeFileSync(outPath, lines.join("\n") + "\n");
console.log(lines.slice(0, 34).join("\n"));
console.log(`\nFull report: ${outPath}`);
