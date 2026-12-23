import { ALEF, FEH, HAMZA, HEH, KAF, WAW, WAW_HAMZA, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 460–461 and al-Wāfī: huzuwan and kufuwan. Recognition uses
 * lexical letters and vowels, not outcome hints. */
export function shubahHuzuwan(word: Word):
  { readonly line: 461; readonly carrierIndex: number; readonly lexical: "huzuwan" | "kufuwan";
    readonly readings: readonly ["hamza"]; readonly hafs: "waw" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 2 < letters.length; i++) {
    const first = letters[i]!, second = letters[i + 1]!, carrier = letters[i + 2]!;
    const lexical = first.base === HEH && second.base === ZAIN ? "huzuwan"
      : first.base === KAF && second.base === FEH ? "kufuwan" : undefined;
    if (!lexical || first.vowel !== "damma" || second.vowel !== "damma" || second.shadda ||
        ![HAMZA, WAW, WAW_HAMZA].includes(carrier.base)) continue;
    if (letters.length > i + 3 && !(letters.length === i + 4 && letters[i + 3]?.base === ALEF)) continue;
    return { line: 461, carrierIndex: i + 2, lexical, readings: ["hamza"], hafs: "waw" };
  }
  return undefined;
}
