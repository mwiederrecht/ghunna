import { BEH, TEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 503 and al-Wāfī: buyūt with any cited prefix or suffix. */
export function shubahBuyut(word: Word):
  { readonly line: 503; readonly baIndex: number; readonly readings: readonly ["kasra"]; readonly hafs: "damma" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 3 < letters.length; i++) {
    if (letters[i]?.base === BEH && letters[i + 1]?.base === YEH && letters[i + 2]?.base === WAW && letters[i + 3]?.base === TEH) {
      return { line: 503, baIndex: i, readings: ["kasra"], hafs: "damma" };
    }
  }
  return undefined;
}
