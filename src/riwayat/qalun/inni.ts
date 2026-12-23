import { ALEF_HAMZA_BELOW, FEH, HAMZAT_WASL, HAMZA_FAMILY, NOON, WAW, YEH, ALEF_MAKSURA } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Nāfiʿ opens the possessive yāʾ of innī before a moving qaṭʿ hamzah:
 * al-Wāfī on Shāṭibiyyah 390–391, 400–406. */
export function qalunInniYah(word: readonly ReadingPosition[], source: Word, next: ReadingPosition | undefined, nextSource: Word | undefined): number | undefined {
  const offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  const stem = word.slice(offset, -1);
  const inni = stem.length === 2 && stem[0]?.base === ALEF_HAMZA_BELOW &&
    stem[1]?.base === NOON && stem[1]?.vowel === "kasra" && stem[1]?.shadda;
  // The commentary explicitly gives rabbī and nafsī before a kasra hamzah;
  // do not extend the productive rule to lookalike yāʾs that have exceptions.
  const nextVowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
  const rabbi = stem.length === 2 && stem[0]?.base === 0x0631 && stem[0]?.vowel === "fatha" &&
    stem[1]?.base === 0x0628 && stem[1]?.vowel === "kasra" && stem[1]?.shadda;
  const nafsi = stem.length === 3 && stem[0]?.base === NOON && stem[0]?.vowel === "fatha" &&
    stem[1]?.base === FEH && stem[2]?.base === 0x0633 && stem[2]?.vowel === "kasra";
  const index = word.length - 1;
  if ((!inni && !(nextVowel === "kasra" && (rabbi || nafsi))) || source.letters.length !== word.length ||
      ![YEH, ALEF_MAKSURA].includes(word[index]?.base ?? -1) ||
      ![YEH, ALEF_MAKSURA].includes(source.letters[index]?.base ?? -1) ||
      !next || !HAMZA_FAMILY.has(next.base) || nextSource?.letters[0]?.base === HAMZAT_WASL) return undefined;
  if (!nextVowel) return undefined;
  return index;
}
