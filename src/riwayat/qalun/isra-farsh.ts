import { ALEF, BEH, HAMZA, LAM, QAF, SEEN, TAH, TEH_MARBUTA, YEH } from "../../chars.js";

/** Nāfiʿ's al-Isrāʾ and al-Shuʿarāʾ readings, al-Wāfī 820–821. */
export const QALUN_ISRA_FARSH = [
  ...[[17, 35, 5], [26, 182, 1]].map(([surah, ayah, word]) => ({
    surah: surah!, ayah: ayah!, word: word!, parameter: "fixed", readings: [{ name: "bi-l-qusṭāsi", option: "fixed" }], poemLines: [820],
    bases: [BEH, ALEF, LAM, QAF, SEEN, TAH, ALEF, SEEN], vowels: ["kasra", null, null, "damma", null, "fatha", null, "kasra"], doubled: [], wasl: [1] } as const)),
  { surah: 17, ayah: 38, word: 3, parameter: "fixed", readings: [{ name: "sayyiʾatan", option: "fixed" }], poemLines: [821],
    bases: [SEEN, YEH, HAMZA, TEH_MARBUTA], vowels: ["fatha", "kasra", "fatha", null], tanwins: [null, null, null, "fath"], doubled: [1] },
] as const;
