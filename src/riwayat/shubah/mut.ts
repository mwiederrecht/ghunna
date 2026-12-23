import { ALEF, FEH, MEEM, NOON, TEH, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 574 and al-Wāfī: the past-tense muttu/muttum/mutnā forms. */
export function shubahMut(word: Word, surah: number):
  { readonly line: 574; readonly mimIndex: number; readonly readings: readonly ["damma"]; readonly hafs: "damma" | "kasra" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 1 < letters.length; i++) {
    if (!letters.slice(0, i).every((letter) => letter.base === WAW || letter.base === FEH)) continue;
    if (letters[i]?.base !== MEEM || letters[i + 1]?.base !== TEH) continue;
    const suffix = letters.slice(i + 2).map((letter) => letter.base);
    if (!(suffix.length === 0 || (suffix.length === 1 && suffix[0] === MEEM) ||
        (suffix.length === 2 && suffix[0] === NOON && suffix[1] === ALEF))) continue;
    if (suffix.length === 2 ? !letters[i + 1]?.sukun : !letters[i + 1]?.shadda) continue;
    return { line: 574, mimIndex: i, readings: ["damma"], hafs: surah === 3 ? "damma" : "kasra" };
  }
  return undefined;
}
