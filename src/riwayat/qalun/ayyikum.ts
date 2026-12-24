import { BEH, HAMZA_FAMILY, KAF, MEEM, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** In bi-ayyikum both aligned spellings carry an extra yāʾ position before
 * the doubled lexical yāʾ. It is not a second consonant merger. */
export function qalunAyyikumSeat(target: readonly ReadingPosition[], source: Word): number | undefined {
  if (target.length !== 6 || source.letters.length !== 6 || target[0]?.base !== BEH || source.letters[0]?.base !== BEH ||
      !HAMZA_FAMILY.has(target[1]?.base ?? -1) || !HAMZA_FAMILY.has(source.letters[1]?.base ?? -1) || source.letters[1]?.vowel !== "fatha" ||
      target[2]?.base !== YEH || source.letters[2]?.base !== YEH || target[2]?.vowel || source.letters[2]?.vowel ||
      target[3]?.base !== YEH || source.letters[3]?.base !== YEH || source.letters[3]?.vowel !== "kasra" ||
      target[4]?.base !== KAF || source.letters[4]?.base !== KAF || target[5]?.base !== MEEM || source.letters[5]?.base !== MEEM) return undefined;
  return 2;
}
