import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** An independent vocalized form, without printed recitation outcome signs.
 * Keep the first vowel: it can distinguish a verb from a noun. */
export function stopVowelFormKey(word: Word): string {
  return word.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map(l => {
    const base = l.base === HAMZAT_WASL || HAMZA_FAMILY.has(l.base) ? ALEF : l.base === ALEF_MAKSURA ? YEH : l.base;
    return `${String.fromCodePoint(base)}:${l.vowel ?? "_"}:${l.tanwin ?? "_"}:${l.shadda ? "s" : "_"}`;
  }).join("|");
}
