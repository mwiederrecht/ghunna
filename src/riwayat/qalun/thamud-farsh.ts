import { ALEF, DAL, MEEM, THEH, WAW } from "../../chars.js";

/** Al-Wāfī 762–763: Nāfiʿ sounds tanwīn at these four sites. */
export const QALUN_THAMUD_FARSH = [
  { surah: 11, ayah: 67, word: 6, parameter: "fixed", readings: [{ name: "thamūdan", option: "fixed" }], poemLines: [762, 763],
    bases: [THEH, MEEM, WAW, DAL, ALEF], vowels: ["fatha", "damma", null, null, null], tanwins: [null, null, null, "fath", null], doubled: [] },
  ...[[25, 38, 1], [29, 38, 1], [53, 50, 0]].map(([surah, ayah, word]) => ({
    surah: surah!, ayah: ayah!, word: word!, parameter: "fixed", readings: [{ name: "wa-thamūdan", option: "fixed" }], poemLines: [762, 763],
    bases: [WAW, THEH, MEEM, WAW, DAL, ALEF], vowels: ["fatha", "fatha", "damma", null, null, null], tanwins: [null, null, null, null, "fath", null], doubled: [] } as const)),
] as const;
