import { ALEF, ALEF_HAMZA_BELOW, DAGGER_ALIF, DAL, HEH, KAF, LAM, MEEM, NOON, QAF, YEH } from "../../chars.js";

/** Nāfiʿ's cited readings in Maryam through al-Anbiyāʾ, al-Wāfī 868–887. */
export const QALUN_MARYAM_ANBIYA_FARSH = [
  ...[[19, 91], [42, 3]].map(([surah, ayah]) => ({ surah: surah!, ayah: ayah!, word: 0, parameter: "fixed",
    readings: [{ name: "yakādu", option: "fixed" }], poemLines: [868, 869],
    bases: [YEH, KAF, ALEF, DAL], vowels: ["fatha", "fatha", null, "damma"], doubled: [] } as const)),
  ...[[20, 52], [43, 9]].map(([surah, ayah]) => ({ surah: surah!, ayah: ayah!, word: 4, parameter: "fixed",
    readings: [{ name: "mihādan", option: "fixed" }], poemLines: [874, 875],
    bases: [MEEM, HEH, DAGGER_ALIF, DAL, ALEF], vowels: ["kasra", "fatha", null, null, null], tanwins: [null, null, null, "fath", null], doubled: [] } as const)),
  { surah: 20, ayah: 62, word: 1, parameter: "fixed", readings: [{ name: "inna", option: "fixed" }], poemLines: [876, 877],
    bases: [ALEF_HAMZA_BELOW, NOON], vowels: ["kasra", "fatha"], doubled: [1] },
  ...[[21, 4], [21, 111]].map(([surah, ayah]) => ({ surah: surah!, ayah: ayah!, word: 0, parameter: "fixed",
    readings: [{ name: "qul", option: "fixed" }], poemLines: [887],
    bases: [QAF, LAM], vowels: ["damma", null], doubled: [] } as const)),
] as const;
