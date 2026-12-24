import { ALEF, ALEF_HAMZA_BELOW, NOON, THAL } from "../../chars.js";

/** Declarative members of Nāfiʿ's repeated-interrogative pairs. The other
 * member is handled by the ordinary two-hamzah policy. Al-Wāfī 789–793. */
export const QALUN_REPEATED_DECLARATIVES = [
  ...[[13, 5, 7], [17, 49, 5], [17, 98, 10], [23, 83, 6], [32, 9, 5], [37, 16, 5], [37, 53, 5], [56, 50, 7]]
    .map(([surah, ayah, word]) => ({ surah: surah!, ayah: ayah!, word: word!, parameter: "fixed",
      readings: [{ name: "innā (declarative)", option: "fixed" }], poemLines: [789, 790, 791, 792, 793],
      bases: [ALEF_HAMZA_BELOW, NOON, ALEF], vowels: ["kasra", "fatha", null], doubled: [1] } as const)),
  ...[[27, 69, 3], [79, 11, 0]].map(([surah, ayah, word]) => ({ surah: surah!, ayah: ayah!, word: word!, parameter: "fixed",
    readings: [{ name: "idhā (declarative)", option: "fixed" }], poemLines: [789, 790, 791, 792, 793],
    bases: [ALEF_HAMZA_BELOW, THAL, ALEF], vowels: ["kasra", "fatha", null], doubled: [] } as const)),
] as const;
