import { AIN, ALEF, DAL, DAGGER_ALIF, KHAH, LAM, MEEM, NOON, REH, SEEN, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited forms, al-Wāfī 902 and 908–909. */
export const QALUN_MUMINUN_FARSH = [
  ...[[22, 60, 7], [31, 29, 7]].map(([surah, ayah, word]) => ({ surah: surah!, ayah: ayah!, word: word!, parameter: "fixed",
    readings: [{ name: "tadʿūn", option: "fixed" }], poemLines: [902],
    bases: [TEH, DAL, AIN, WAW, NOON], vowels: ["fatha", null, "damma", null, "fatha"], doubled: [] } as const)),
  { surah: 23, ayah: 93, word: 0, parameter: "fixed", readings: [{ name: "ʿālimu", option: "fixed" }], poemLines: [908],
    bases: [AIN, DAGGER_ALIF, LAM, MEEM], vowels: ["fatha", null, "kasra", "damma"], doubled: [] },
  ...[[23, 111, 1], [38, 62, 1]].map(([surah, ayah, word]) => ({ surah: surah!, ayah: ayah!, word: word!, parameter: "fixed",
    readings: [{ name: "sukhriyyan", option: "fixed" }], poemLines: [909],
    bases: [SEEN, KHAH, REH, YEH, ALEF], vowels: ["damma", null, "kasra", null, null], tanwins: [null, null, null, "fath", null], doubled: [3] } as const)),
] as const;
