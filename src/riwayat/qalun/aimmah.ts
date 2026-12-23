import { HAMZA_FAMILY, MEEM, TEH_MARBUTA, YEH, YEH_HAMZA } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** In aʾimmah, Qālūn softens the second hamzah without a separating alif
 * (al-Wāfī on Shāṭibiyyah 183 and 199). */
export function qalunAimmahHamzah(target: readonly ReadingPosition[], source: Word, index: number): ReadingPosition | undefined {
  const p = target[index], prior = source.letters[index - 1], original = source.letters[index], mim = source.letters[index + 1], end = source.letters[index + 2];
  if (!p || p.base !== YEH || !prior || !HAMZA_FAMILY.has(prior.base) || prior.vowel !== "fatha" ||
      original?.base !== YEH_HAMZA || original.vowel !== "kasra" || mim?.base !== MEEM || !mim.shadda || end?.base !== TEH_MARBUTA || index + 3 !== source.letters.length) return undefined;
  return { ...p, base: YEH_HAMZA, vowel: "kasra", sukun: false, silent: null };
}
