import { FIXED_READINGS, fixedPositions, type FixedSite } from "./fixed-readings.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { QALUN_TAZAHARA, qalunTazahara } from "./tazahara.js";
import { QALUN_GHUFR, qalunGhufr } from "./ghufr.js";
import { QALUN_SABIIN, qalunSabiin } from "./sabiin.js";
import { QALUN_TRIPLE_HAMZA, qalunTripleHamza } from "./triple-hamza.js";
import { QALUN_SALASIL, qalunSalasil } from "./salasil.js";
import { WordTableIndex } from "../common/word-index.js";

type Site = Extract<FarshEntry, { readonly surah: number }> & {
  readonly yaIdafah?: { readonly letter: number; readonly nextBases: readonly number[]; readonly lines: readonly number[] };
};
export interface ResolvedFarshWord { readonly site: Site; readonly items: readonly ReadingItem[] }

const fixed = new WordTableIndex<FixedSite, ReadingPosition, ReadingPosition[]>();
fixed.add(FIXED_READINGS, (site, positions, _start, stop) => fixedPositions(site, positions, stop));

/** Normalize before resolving boundaries so a change of final vowel or
 * initial waṣl is visible from both sides of the same junction. */
export function fixedWords(ref: { surah: number; ayah: number } | undefined, words: ReadonlyMap<number, readonly ReadingPosition[]>,
  stops: ReadonlySet<number>) {
  const result = new Map<number, {site: FixedSite; positions: ReadingPosition[]}>();
  if (ref) for (const {site, resolve} of fixed.get(ref.surah, ref.ayah)) {
    const positions = resolve(words.get(site.word) ?? [], false, stops.has(site.word));
    if (!positions) continue;
    if (result.has(site.word)) throw new Error("Conflicting fixed readings");
    result.set(site.word, {site, positions});
  }
  return result;
}

const tables = new WordTableIndex<Site, ReadingPosition, ReadingItem[]>();
tables.add(QALUN_TAZAHARA, qalunTazahara);
tables.add(QALUN_GHUFR, qalunGhufr);
tables.add(QALUN_SABIIN, qalunSabiin);
tables.add(QALUN_TRIPLE_HAMZA, qalunTripleHamza);
tables.add(QALUN_SALASIL, qalunSalasil);

/** Resolve every table entry for a verse, including multiple entries in the
 * same verse, using this recitation's own word indices. */
export function qalunFarshWords(ref: { readonly surah: number; readonly ayah: number } | undefined,
  words: ReadonlyMap<number, readonly ReadingPosition[]>, starts: ReadonlySet<number>, stops: ReadonlySet<number>): Map<number, ResolvedFarshWord> {
  const result = new Map<number, ResolvedFarshWord>();
  if (!ref) return result;
  for (const { site, resolve } of tables.get(ref.surah, ref.ayah)) {
    const sounds = resolve(words.get(site.word) ?? [], starts.has(site.word), stops.has(site.word));
    if (!sounds) continue;
    if (result.has(site.word)) throw new RangeError("Overlapping Qālūn farsh entries for one word");
    result.set(site.word, { site, items: sounds });
  }
  return result;
}
