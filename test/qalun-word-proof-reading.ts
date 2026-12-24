/** Reads a verse of Qālūn with the core and writes its sounds in the plain
 * notation of qalun-word-proof-text.ts. It needs the local corpus. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import type { Annotation } from "../src/annotation.js";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { annotateWithProfile, type SharedAnnotateOptions, type SharedProfile } from "../src/riwayat/common/core.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Reading, ReadingItem } from "../src/riwayat/common/phonology.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { QALUN_PROFILE } from "../src/riwayat/qalun/engine.js";
import { tokenize, type TokenizedVerse } from "../src/tokenizer.js";
import { QALUN_FILE } from "./qalun-word-proof-text.js";

const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(QALUN_FILE, "utf8")) as unknown);
const tanzil = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((l) => { const [s, a, ...t] = l.split("|"); return [`${s}|${a}`, t.join("|")] as const; }));
export interface CoreVerse { readonly reading: Reading; readonly annotations: readonly Annotation[]; readonly tokens: TokenizedVerse }
const aligned = new Map<string, ReturnType<typeof alignedTanzilWords>>();
const align = (s: number, a: number): ReturnType<typeof alignedTanzilWords> => {
  const key = `${s}:${a}`;
  if (!aligned.has(key)) aligned.set(key, corpus.get(s, a) === undefined ? undefined : alignedTanzilWords(corpus, tanzil, s, a));
  return aligned.get(key);
};

export function coreVerse(surah: number, ayah: number, mode: "continue" | "stop", more: { stopAt?: number; startFresh?: boolean; riwayah?: RiwayahParams } = {}, alone = false): CoreVerse {
  // `alone`: only the sounds, without labels and without the neighbour verses.
  const text = corpus.get(surah, ayah)!, following = alone ? undefined : corpus.get(surah, ayah + 1), preceding = ayah > 1 && !alone ? corpus.get(surah, ayah - 1) : undefined;
  const nextSurah = !alone && following === undefined && corpus.get(surah + 1, 1) !== undefined ? surah + 1 : undefined;
  const tokens = tokenize(text, { profile: "kfgqpc" });
  let reading: Reading | undefined;
  const profile: SharedProfile = { ...QALUN_PROFILE, passes: [...(alone ? [] : QALUN_PROFILE.passes), (r) => { reading = r; return []; }] };
  const own = align(surah, ayah), next = following !== undefined ? align(surah, ayah + 1) : undefined, before = preceding !== undefined ? align(surah, ayah - 1) : undefined;
  const previous = preceding !== undefined && before ? before[tokenize(preceding, { profile: "kfgqpc" }).words.length - 1] : undefined;
  const opts: SharedAnnotateOptions = { riwayah: QALUN, ...more, mode, verseRef: { surah, ayah }, saktAfterWord: [],
    ...(own ? { alignedSourceWords: own } : {}), ...(next ? { alignedFollowingWords: next } : {}), ...(before ? { alignedPrecedingWords: before } : {}),
    ...(previous ? { alignedPreviousWord: previous } : {}),
    ...(following !== undefined ? { followingText: following } : {}), ...(preceding !== undefined ? { precedingText: preceding } : {}),
    ...(nextSurah !== undefined ? { nextSurah } : {}) };
  const annotations = annotateWithProfile(tokens, opts, profile);
  return { reading: reading!, annotations, tokens };
}

const V: Record<string, string> = { fatha: "a", kasra: "i", damma: "u", fath: "a", kasr: "i", damm: "u" };
/** The core's sounds in the notation of the proof, one string for each word. */
export function coreWords(reading: Reading, count: number): string[] {
  const out = Array.from({ length: count }, () => "");
  for (const item of reading.items as readonly ReadingItem[]) {
    if (!("origin" in item) || item.origin.source) continue;
    const w = item.origin.word;
    if (item.kind === "consonant") { const c = String.fromCodePoint(item.sourceBase === 0x0629 && item.base === 0x0647 ? item.base : item.sourceBase ?? item.base).replace("ة", "ت").replace("ى", "ي"); out[w] += item.geminated ? c + c : c; }
    else if (item.kind === "vowel") {
      const v = V[item.vowel] ?? "?";
      out[w] += item.length === "long" ? v.toUpperCase() : v;
      if (item.intensity === "ikhtilas" || item.quality === "ishmam") out[w] = out[w]!.slice(0, -1) + "ə" + (item.length === "long" ? "ي" : "");
      if (item.quality === "imala" || item.quality === "taqlil") out[w] += "'";
    } else if (item.kind === "hamzah") out[w] += (item.state === "realized" ? "ء" : item.state === "softened" ? "~" : "");
    else if (item.kind === "tanwin") out[w] += { fathatan: "a", kasratan: "i", dammatan: "u" }[item.vowel as string] ?? V[item.vowel as string] ?? `(${item.vowel})`, out[w] += "N";
    else if (item.kind === "wasl") out[w] += item.state === "realized" ? `[^${item.vowel ? V[item.vowel] : ""}]` : "^";
    else if (item.kind === "unresolved") out[w] += "!";
  }
  // A long vowel stands after its short one; the first letter can be doubled by the word before.
  return out.map((x) => x.replace(/([aiu])([AIU])/gu, (all, a: string, b: string) => a.toUpperCase() === b ? b : all).replace(/^([^\^[aiu])\1/u, "$1").replace(/^\[\^.?\]/u, "^"));
}
/** The derived joined form as the core should sound it before the next word:
 * the article merged, the long vowel short before hamzat al-waṣl. */
export function sounded(text: string, next: string | undefined): string {
  let s = text.replace(/ /gu, "").replace(/^(.*\^)ل([تثدذرزسشصضطظن])\2/u, "$1$2$2")
    .replace(/^((?:وa|فa)?لi|(?:وa)?لa|ءA)ل([تثدذرزسشصضطظن])\2?(?=[aiuAIU~])/u, "$1$2$2")
    .replace(/(\^|لi|ءA)للAه([aiu])$/u, "$1للaه$2").replace(/°/u, "").replace(/([دط])ت(?=[aiuAIU])/gu, "$1تت").replace(/خaذت(?=[aiu])/gu, "خaذتت").replace("لuقكuم", "لuقككuم").replace(/^\^لuء/u, "^للuء");
  if (next?.startsWith("^")) s = s.replace(/[AIU]$/u, (v) => v.toLowerCase());
  return shape(s);
}
/** Differences of notation only: a small yāʾ, the third hamzah, a letter merged
 * inside its word, the leaning alif of hārin. */
export const shape = (x: string): string => x.replace(/ۦ/gu, "ي").replace(/~aءA/u, "~A").replace(/(.)\1\1/gu, "$1$1")
  .replace("a'A'", "A").replace("سəI", "سəي").replace(/^بiنن(?=aبIءIن)/u, "بi^نن");
export const verses = (): [number, number][] => {
  const rows: [number, number][] = [];
  for (let s = 1; s <= 114; s++) for (let a = 1; corpus.get(s, a) !== undefined; a++) rows.push([s, a]);
  return rows;
};
