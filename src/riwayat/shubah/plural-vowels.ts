import { AIN, BEH, GHAIN, KHAH, NOON, SHEEN, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 628 and al-Wāfī on ghuyūb, ʿuyūn and shuyūkh. */
export function shubahPluralVowel(word: Word, surah: number, ayah: number):
  { readonly line: 628; readonly letterIndex: number; readonly lexical: "ghuyub" | "uyun" | "shuyukh";
    readonly readings: readonly ["kasra"]; readonly hafs: "damma" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 3 < letters.length; i++) {
    if (letters[i + 1]?.base !== YEH || letters[i + 2]?.base !== WAW) continue;
    const first = letters[i]?.base, last = letters[i + 3]?.base;
    const lexical = first === GHAIN && last === BEH ? "ghuyub"
      : first === AIN && last === NOON ? "uyun"
      : first === SHEEN && last === KHAH && surah === 40 && ayah === 67 ? "shuyukh" : undefined;
    if (lexical) return { line: 628, letterIndex: i, lexical, readings: ["kasra"], hafs: "damma" };
  }
  return undefined;
}
