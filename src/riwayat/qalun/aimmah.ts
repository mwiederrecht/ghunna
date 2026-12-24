import { HAMZA_FAMILY, MEEM, TEH_MARBUTA, YEH, YEH_HAMZA } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { LetterEdit } from "../common/align-word.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** In aʾimmah, Qālūn softens the second hamzah without a separating alif
 * (al-Wāfī on Shāṭibiyyah 183 and 199). */
export function qalunAimmahHamzah(target: readonly ReadingPosition[], source: Word): LetterEdit[] | undefined {
  const index = source.letters.length - 3, prior = source.letters[index - 1], [original, mim, end] = source.letters.slice(index);
  if (index < 1 || target.length !== source.letters.length || target[index]?.base !== YEH || !prior || !HAMZA_FAMILY.has(prior.base) || prior.vowel !== "fatha" ||
      original?.base !== YEH_HAMZA || original.vowel !== "kasra" || mim?.base !== MEEM || !mim.shadda || end?.base !== TEH_MARBUTA) return undefined;
  return [{ index, base: YEH_HAMZA, vowel: "kasra" }];
}
