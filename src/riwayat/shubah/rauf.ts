import { ALEF, FEH, HAMZA, REH, WAW, WAW_HAMZA } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 487 and al-Wāfī: raʾūf wherever it occurs. The recognition
 * uses lexical letters and vowels, never a printed outcome hint. */
export function shubahRauf(word: Word):
  { readonly line: 487; readonly hamzaIndex: number; readonly writtenLongWaw: boolean;
    readonly readings: readonly ["short"]; readonly hafs: "long" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 2 < letters.length; i++) {
    const ra = letters[i]!, hamza = letters[i + 1]!;
    if (ra.base !== REH || ra.vowel !== "fatha" || ![HAMZA, WAW_HAMZA].includes(hamza.base) || hamza.vowel !== "damma") continue;
    const writtenLongWaw = letters[i + 2]?.base === WAW;
    const fehIndex = i + (writtenLongWaw ? 3 : 2);
    if (letters[fehIndex]?.base !== FEH) continue;
    // Only a final alif seat may follow the fāʾ in these occurrences; this
    // excludes other roots and derivatives with the same initial letters.
    if (letters.length > fehIndex + 1 && !(letters.length === fehIndex + 2 && letters[fehIndex + 1]?.base === ALEF)) continue;
    return { line: 487, hamzaIndex: i + 1, writtenLongWaw, readings: ["short"], hafs: "long" };
  }
  return undefined;
}
