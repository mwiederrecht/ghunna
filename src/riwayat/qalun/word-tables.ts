import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { QALUN_BAQARAH_FARSH, qalunBaqarahFarsh } from "./baqarah-farsh.js";
import { QALUN_TAZAHARA, qalunTazahara } from "./tazahara.js";
import { QALUN_GHUFR, qalunGhufr } from "./ghufr.js";
import { QALUN_SABIIN, qalunSabiin } from "./sabiin.js";
import { QALUN_TRIPLE_HAMZA, qalunTripleHamza } from "./triple-hamza.js";
import { QALUN_SALASIL, qalunSalasil } from "./salasil.js";
import { QALUN_DIFAA } from "./difaa.js";
import { QALUN_CITED_FARSH } from "./cited-farsh.js";
import { QALUN_TAIR } from "./tair.js";
import { QALUN_VERB_FARSH } from "./verb-farsh.js";

type Site = Extract<FarshEntry, { readonly surah: number }> & {
  readonly yaIdafah?: { readonly letter: number; readonly nextBases: readonly number[]; readonly lines: readonly number[] };
};
export interface ResolvedFarshWord { readonly site: Site; readonly items: readonly ReadingItem[] }

/** Resolve every table entry for a verse, including multiple entries in the
 * same verse, using this recitation's own word indices. */
export function qalunFarshWords(ref: { readonly surah: number; readonly ayah: number } | undefined,
  words: ReadonlyMap<number, readonly ReadingPosition[]>, starts: ReadonlySet<number>, stops: ReadonlySet<number>): Map<number, ResolvedFarshWord> {
  const result = new Map<number, ResolvedFarshWord>();
  if (!ref) return result;
  function add<S extends Site>(sites: readonly S[], resolve: (site: S, positions: readonly ReadingPosition[], start: boolean, stop: boolean) => ReadingItem[] | undefined): void {
    for (const site of sites) {
      if (site.surah !== ref!.surah || site.ayah !== ref!.ayah) continue;
      const sounds = resolve(site, words.get(site.word) ?? [], starts.has(site.word), stops.has(site.word));
      if (!sounds) continue;
      if (result.has(site.word)) throw new RangeError("Overlapping Qālūn farsh entries for one word");
      result.set(site.word, { site, items: sounds });
    }
  }
  add(QALUN_BAQARAH_FARSH, qalunBaqarahFarsh);
  add(QALUN_TAZAHARA, qalunTazahara);
  add(QALUN_GHUFR, qalunGhufr);
  add(QALUN_SABIIN, qalunSabiin);
  add(QALUN_TRIPLE_HAMZA, qalunTripleHamza);
  add(QALUN_SALASIL, qalunSalasil);
  add(QALUN_DIFAA, qalunBaqarahFarsh);
  add(QALUN_CITED_FARSH, qalunBaqarahFarsh);
  add(QALUN_TAIR, qalunBaqarahFarsh);
  add(QALUN_VERB_FARSH, qalunBaqarahFarsh);
  return result;
}
