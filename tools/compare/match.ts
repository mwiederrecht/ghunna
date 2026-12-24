/** The matching step shared by compare.ts and differences.ts. */
import { readFileSync } from "node:fs";
import { loadTanzilText, verseKey } from "./corpus.ts";
import { buildVerseIndexMap } from "./reference-map.ts";
import { REFERENCE_STOP_ONLY, TO_REFERENCE, TO_REFERENCE_STOP } from "./rule-map.ts";
import { annotate } from "../../src/engine.ts";
import { HAFS_SAKT_SITES } from "../../src/riwayah.ts";

export interface RefAnnotation { rule: string; start: number; end: number }
interface RefVerse { surah: number; ayah: number; annotations: RefAnnotation[] }
export interface Span { start: number; end: number }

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

export const VERDICTS = [
  "exact", "overlap", "engine-only", "reference-only",
  "basmalah", "verse-boundary", "plain-tabii", "fawatih",
] as const;
export type Verdict = (typeof VERDICTS)[number];
export const SET_ASIDE: readonly Verdict[] = ["basmalah", "verse-boundary", "plain-tabii", "fawatih"];

/** One pair, or one span without a partner. */
export interface Row {
  key: string;
  cat: string;
  verdict: Verdict;
  /** the engine's span and the reference's, in codepoints of the bundled text */
  engine?: Span;
  reference?: Span;
}
export interface VerseContext { text: string; basmalahEnd: number; reference: RefAnnotation[] }

/** Runs the engine over the text and pairs its spans with the reference's. */
export function match(stopMode: boolean, onlyVerse?: string): { rows: Row[]; verses: Map<string, VerseContext> } {
  const ruleMap = stopMode ? TO_REFERENCE_STOP : TO_REFERENCE;
  const rows: Row[] = [];
  const verses = new Map<string, VerseContext>();
  for (const v of reference) {
    const key = verseKey(v.surah, v.ayah);
    if (onlyVerse && key !== onlyVerse) continue;
    const text = canonical.get(key)!;
    const map = buildVerseIndexMap(text, referenceText.get(key)!);
    const cps = [...text];
    const add = (cat: string, verdict: Verdict, engine?: Span, reference?: Span) => rows.push({ key, cat, verdict, ...(engine ? { engine } : {}), ...(reference ? { reference } : {}) });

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

    verses.set(key, { text, basmalahEnd, reference: v.annotations.map((a) => ({ rule: a.rule, ...map.mapRange(a.start, a.end) })) });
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
        if (!omitted) { add("madd_2", "plain-tabii", { start: a.range[0], end: a.range[1] }); continue; }
      }
      if (a.range[0] < basmalahEnd) { add(cat, "basmalah", { start: a.range[0], end: a.range[1] }); continue; }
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
          add(cat, t.start === o.start && t.end === o.end ? "exact" : "overlap", o, t);
        } else if (o.start === basmalahEnd && (cat === "hamzat_wasl" || cat === "ghunnah")) {
          // verse-initial: the reference assumes a fresh start before each verse
          add(cat, "verse-boundary", o);
        } else if (cat === "madd_2" && (o.end >= cps.length || cps[o.end] === " ")) {
          // word-final natural lengthening: outside the reference's scope
          add(cat, "plain-tabii", o);
        } else if (cat === "madd_2" && o.start >= lastWordStart) {
          // inside the verse-final word: under the reference's assumed stop this
          // is the lengthening before an incidental sukūn
          add(cat, "verse-boundary", o);
        } else if (cat === "silent" && cps.slice(o.start, o.end).includes("۠")) {
          // alif silent in continuation (أَنَا۠): the reference never annotates these
          add(cat, "plain-tabii", o);
        } else if ((cat === "idghaam_ghunnah" || cat === "ikhfa") && FAWATIH_VERSES.has(key)) {
          // assimilation between the letter names of the openings
          add(cat, "fawatih", o);
        } else {
          add(cat, "engine-only", o);
        }
      }
      for (let i = 0; i < theirs.length; i++) {
        if (used.has(i)) continue;
        const t = theirs[i]!;
        if (t.start >= lastWordStart) {
          // verse-final: produced by the reference's assumed stop
          add(cat, "verse-boundary", undefined, t);
        } else {
          add(cat, "reference-only", undefined, t);
        }
      }
    }
  }
  return { rows, verses };
}
