import { ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, DAL, HAH, JEEM, KHAH, LAM, MEEM, REH, TEH, TEH_MARBUTA, WAW } from "../../chars.js";

/** Nāfiʿ's cited al-Nisāʾ readings, al-Wāfī 542, 597–598. */
export const QALUN_NISA_VOWELS_FARSH = [
  { surah: 4, ayah: 24, word: 10, parameter: "fixed", readings: [{ name: "wa-aḥalla", option: "fixed" }], poemLines: [597],
    bases: [WAW, ALEF_HAMZA_ABOVE, HAH, LAM], vowels: ["fatha", "fatha", "fatha", "fatha"], doubled: [3] },
  { surah: 4, ayah: 29, word: 11, parameter: "fixed", readings: [{ name: "tijāratun", option: "fixed" }], poemLines: [542],
    bases: [TEH, JEEM, DAGGER_ALIF, REH, TEH_MARBUTA], vowels: ["kasra", "fatha", null, "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 4, ayah: 31, word: 10, parameter: "fixed", readings: [{ name: "madkhalan", option: "fixed" }], poemLines: [598],
    bases: [MEEM, DAL, KHAH, LAM, ALEF], vowels: ["fatha", null, "fatha", null, null], tanwins: [null, null, null, "fath", null], doubled: [] },
] as const;
