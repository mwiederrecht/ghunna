import { ALEF, HAMZAT_WASL, HAMZA_FAMILY, LAM, QAMARI_LETTERS, SHAMSI_LETTERS } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Recognize the article from its lexical position and following letter.
 * Neither a printed sukūn nor a printed assimilation shaddah is needed. */
export function isArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  const p = word[index], before = word[index - 1], after = word[index + 1];
  if (!p || p.base !== LAM || p.shadda || p.vowel || p.tanwin || !after) return false;
  const articlePrefix = before?.base === HAMZAT_WASL || before?.base === LAM && (before.vowel === "kasra" || before.vowel === "fatha") ||
    before?.base === ALEF && !before.vowel && !before.tanwin && !before.shadda && !before.sukun;
  return !!articlePrefix && (QAMARI_LETTERS.has(after.base) || SHAMSI_LETTERS.has(after.base) || HAMZA_FAMILY.has(after.base));
}

export function isSunArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  return isArticleLam(word, index) && SHAMSI_LETTERS.has(word[index + 1]?.base ?? -1);
}
