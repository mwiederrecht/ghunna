import { HAMZAT_WASL, LAM, MEEM, TEH, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 550–551 and al-Wāfī: the definite al-mayyit. The feminine
 * al-maytah and forms referring to someone not yet dead are separate cases. */
export function shubahAlMayyit(word: Word):
  { readonly line: 550; readonly yaIndex: number; readonly readings: readonly ["sakin"]; readonly hafs: "doubled-kasra" } | undefined {
  const letters = word.letters;
  for (let i = 1; i + 3 < letters.length; i++) {
    if (letters[i]?.base === LAM && [HAMZAT_WASL, LAM].includes(letters[i - 1]!.base) && letters[i + 1]?.base === MEEM &&
        letters[i + 2]?.base === YEH && letters[i + 3]?.base === TEH && i + 4 === letters.length) {
      return { line: 550, yaIndex: i + 2, readings: ["sakin"], hafs: "doubled-kasra" };
    }
  }
  return undefined;
}
