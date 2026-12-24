import { HEH, KAF, LAM, MEEM, NOON, QAF, REH, TEH, THAL, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited verb readings, indexed in the Qālūn corpus. */
export const QALUN_ADDITIONAL_VERBS = [
  { surah: 7, ayah: 141, word: 8, parameter: "fixed", readings: [{ name: "yaqtulūna", option: "fixed" }], poemLines: [694, 695, 696],
    bases: [YEH, QAF, TEH, LAM, WAW, NOON], vowels: ["fatha", null, "damma", "damma", null, "fatha"], doubled: [] },
  { surah: 7, ayah: 186, word: 6, parameter: "fixed", readings: [{ name: "wa-nadharuhum", option: "fixed" }], poemLines: [708, 709],
    bases: [WAW, NOON, THAL, REH, HEH, MEEM], vowels: ["fatha", "fatha", "fatha", "damma", "damma", null], doubled: [] },
  { surah: 6, ayah: 24, word: 2, parameter: "fixed", readings: [{ name: "takun", option: "fixed" }], poemLines: [632, 633],
    bases: [TEH, KAF, NOON], vowels: ["fatha", "damma", null], doubled: [] },
] as const;
