import { ALEF, ALEF_HAMZA_ABOVE, DAL, HAH, LAM, WAW } from "../../chars.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { qalunSeparators } from "./separators.js";

/** Ordinary lexical spellings in gaps between alignment anchors. This
 * path is used only at a known corpus location with no contrary witness.
 * Do not guess an unidentified initial alif or a missing first vowel. */
export function qalunIndependentWord(word: readonly ReadingPosition[]): ReadingPosition[] | undefined {
  const first = word[0];
  if (!first || !first.vowel || first.base === ALEF) return undefined;
  const slots = word.map((p, i): ReadingPosition => {
    if (i === 0) return { ...p, shadda: false };
    // At the end of al-Ikhlāṣ the next bāʾ of the basmalah causes
    // iqlāb. Aḥadun is nominative with tanwīn, also before a pause.
    if (word.length === 3 && p.vowel === "damma" && first.base === ALEF_HAMZA_ABOVE &&
        word[1]?.base === HAH && i === 2 && p.base === DAL) return { ...p, vowel: null, tanwin: "damm" };
    // Law before waṣl bears a temporary junction vowel (495–496).
    if (first.base === LAM && word.length === 2 && p.base === WAW && p.vowel === "kasra")
      return { ...p, underlyingSakin: true };
    return p;
  });
  return qalunSeparators(slots);
}
