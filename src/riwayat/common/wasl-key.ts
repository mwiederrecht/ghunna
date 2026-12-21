import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Match an initial connecting-alif form without looking at outcome hints. */
export function waslFormKey(word: Word, ignoreFinalVowel = false): string {
  const letters = word.letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
  return letters.map((l, i) => {
    const base = l.base === HAMZAT_WASL ? ALEF : l.base === ALEF_MAKSURA ? YEH : HAMZA_FAMILY.has(l.base) ? ALEF : l.base;
    const vowel = i && !(ignoreFinalVowel && i === letters.length - 1) ? l.vowel?.[0] ?? (l.tanwin ? `t${l.tanwin}` : "_") : "_";
    return `${String.fromCodePoint(base)}${vowel}${i && l.shadda ? "s" : ""}`;
  }).join("");
}

/** Preserve the written long-alif seat while comparing independent forms;
 * this distinguishes e.g. past iftarā from a present-tense homograph. */
export function waslShapeKey(word: Word): string {
  return word.letters.filter((l) => ![SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => {
    const base = l.base === HAMZAT_WASL || HAMZA_FAMILY.has(l.base) ? ALEF : l.base;
    return String.fromCodePoint(base);
  }).join("");
}
