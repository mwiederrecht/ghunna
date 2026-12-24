import { ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, DAGGER_ALIF, DAL, FEH, KAF, LAM, MEEM, NOON, QAF, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Independently recognizable particles whose last consonant is intrinsically
 * sākin. A vowel written there before waṣl is the junction vowel, not a
 * lexical vowel or a rawm option at a stop (al-Wāfī on 495–498). */
export function isLinkingSakinParticle(word: readonly ReadingPosition[]): boolean {
  const offset = word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha" ? 1 : 0;
  const stem = word.slice(offset), a = stem[0], b = stem[1];
  // The nūn in lākin is intrinsically sākin; its connection vowel is
  // governed by the following waṣl (al-Wāfī on 495–498).
  if (stem.length === 4 && a?.base === LAM && a.vowel === "fatha" && b?.base === DAGGER_ALIF &&
      stem[2]?.base === KAF && stem[2]?.vowel === "kasra" && stem[3]?.base === NOON && !stem[3].shadda && !stem[3].tanwin) return true;
  if (stem.length === 2 && a && b && !b.shadda && !b.tanwin) {
    if (a.base === MEEM && (a.vowel === "fatha" || a.vowel === "kasra") && b.base === NOON) return true;
    if ([ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW].includes(a.base) && (a.vowel === "fatha" || a.vowel === "kasra") && b.base === NOON) return true;
    if (a.base === QAF && a.vowel === "damma" && b.base === LAM) return true;
    if (a.base === ALEF_HAMZA_ABOVE && a.vowel === "fatha" && b.base === WAW) return true;
  }
  return stem.length === 3 && a?.base === LAM && a.vowel === "fatha" && b?.base === QAF && b.vowel === "fatha" &&
    stem[2]?.base === DAL && !stem[2].shadda && !stem[2].tanwin;
}
