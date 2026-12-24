import { ALEF, DAGGER_ALIF, HEH, LAM, QAF, REH, SEEN, SMALL_YEH, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited forms, al-Wāfī 621–625 and 664–665. */
export const QALUN_MAIDA_MESSAGES = [
  { surah: 5, ayah: 55, word: 0, parameter: "fixed", readings: [{ name: "yaqūlu", option: "fixed" }], poemLines: [621, 622],
    bases: [YEH, QAF, WAW, LAM], vowels: ["fatha", "damma", null, "damma"], doubled: [] },
  { surah: 5, ayah: 69, word: 13, parameter: "fixed", readings: [{ name: "risālātihi", option: "fixed" }], poemLines: [623, 624, 625],
    bases: [REH, SEEN, ALEF, LAM, DAGGER_ALIF, TEH, HEH, SMALL_YEH], vowels: ["kasra", "fatha", null, "fatha", null, "kasra", "kasra", null], doubled: [] },
  { surah: 6, ayah: 125, word: 17, parameter: "fixed", readings: [{ name: "risālātihi", option: "fixed" }], poemLines: [664, 665],
    bases: [REH, SEEN, DAGGER_ALIF, LAM, DAGGER_ALIF, TEH, HEH, SMALL_YEH], vowels: ["kasra", "fatha", null, "fatha", null, "kasra", "kasra", null], doubled: [] },
] as const;
