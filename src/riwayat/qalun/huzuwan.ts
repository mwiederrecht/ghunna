import { ALEF, FEH, HEH, KAF, WAW, WAW_HAMZA, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";
import type { WordFamily } from "../common/word-reader.js";

export const QALUN_HUZUWAN: readonly FarshEntry<"hamzah">[] = [
  { everywhere: "huzuwan", parameter: "fixed", readings: [{ name: "huzuʾan with hamzah", option: "hamzah" }], poemLines: [460, 461] },
  { everywhere: "kufuwan", parameter: "fixed", readings: [{ name: "kufuʾan with hamzah", option: "hamzah" }], poemLines: [460, 461] },
];

/** The aligned Ḥafṣ lexical form replaces the hamzah with wāw; Nāfiʿ
 * realizes it in both nouns, in connection and at a stop. */
function huzuwan(target: readonly ReadingPosition[], source: Word):
  { index: number; entry: FarshEntry<"hamzah"> } | undefined {
  const prefix = target[0] && [WAW, FEH].includes(target[0]!.base) ? 1 : 0;
  if (target.length !== prefix + 4 || source.letters.length !== target.length) return undefined;
  const first = target[prefix], second = target[prefix + 1], hamza = target[prefix + 2], alif = target[prefix + 3];
  const which = first?.base === HEH && second?.base === ZAIN ? 0 : first?.base === KAF && second?.base === FEH ? 1 : -1;
  if (which < 0 || first?.vowel !== "damma" || second?.vowel !== "damma" || hamza?.base !== WAW_HAMZA || alif?.base !== ALEF ||
      source.letters[prefix]?.base !== first.base || source.letters[prefix + 1]?.base !== second.base ||
      source.letters[prefix + 2]?.base !== WAW || source.letters[prefix + 3]?.base !== ALEF) return undefined;
  return { index: prefix + 2, entry: QALUN_HUZUWAN[which]! };
}

export const QALUN_HUZUWAN_FAMILIES: readonly WordFamily[] = QALUN_HUZUWAN.map((entry) => ({ entry, edits: (target, source) => {
  const found = huzuwan(target, source);
  return found?.entry === entry ? [{ index: found.index, base: WAW_HAMZA }] : undefined;
} }));
