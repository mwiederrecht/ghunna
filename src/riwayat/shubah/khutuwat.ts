import { ALEF, DAGGER_ALIF, KHAH, TAH, TEH, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 494 and al-Wāfī: khuṭuwāt wherever it occurs. */
export function shubahKhutuwat(word: Word):
  { readonly line: 494; readonly tahIndex: number; readonly readings: readonly ["sakin"]; readonly hafs: "damma" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 4 < letters.length; i++) {
    if (letters[i]?.base !== KHAH || letters[i + 1]?.base !== TAH || letters[i + 2]?.base !== WAW ||
        ![ALEF, DAGGER_ALIF].includes(letters[i + 3]!.base) || letters[i + 4]?.base !== TEH) continue;
    return { line: 494, tahIndex: i + 1, readings: ["sakin"], hafs: "damma" };
  }
  return undefined;
}
