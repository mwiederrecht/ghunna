import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, DAGGER_ALIF, DAL, FEH, HAMZA_FAMILY, TEH, KAF, LAM, MEEM, NOON, QAF, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Feminine nouns written with an open tāʾ (378), with yā abati and ghayābati:
 * their final vowel is the word's own, unlike that of the verbal tāʾ. */
export function isNounInOpenTa(word: readonly ReadingPosition[]): boolean {
  const letters = word.filter((p) => p.base !== DAGGER_ALIF && p.base !== ALEF).map((p) => HAMZA_FAMILY.has(p.base) ? "أ" : String.fromCodePoint(p.base)).join("");
  return /(?:رحمت|نعمت|لعنت|كلمت|سنت|معصيت|بقيت|قرت|فطرت|شجرت|جنت|بنت|مرأت|أبت|غيبت)$/u.test(letters);
}

/** Independently recognizable particles whose last consonant is intrinsically
 * sākin. A vowel written there before waṣl is the junction vowel, not a
 * lexical vowel or a rawm option at a stop (al-Wāfī on 495–498). */
export function isLinkingSakinParticle(word: readonly ReadingPosition[]): boolean {
  const offset = word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha" ? 1 : 0;
  const stem = word.slice(offset), a = stem[0], b = stem[1];
  // Feminine perfect ending -at before waṣl (495–496, qālat ukhruj).
  if (stem.at(-1)?.base === TEH && !stem.at(-1)?.tanwin && !stem.at(-1)?.shadda &&
      stem.at(-2)?.vowel === "fatha" && (stem.at(-1)?.vowel === "kasra" || stem.at(-1)?.vowel === "damma") &&
      stem.length >= 4 && (a?.vowel === "fatha" || a?.vowel === "damma")) {
    return !isNounInOpenTa(stem);
  }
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
