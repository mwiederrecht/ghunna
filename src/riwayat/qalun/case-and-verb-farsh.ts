import { ALEF, BEH, DAD, FEH, HAMZA, HEH, JEEM, KAF, LAM, MEEM, NOON, TEH, THEH, THAL, WAW, YEH, ZAIN } from "../../chars.js";

/** Cited Nāfiʿ forms, including case endings that differ from Ḥafṣ. */
export const QALUN_CASE_AND_VERB_FARSH = [
  { surah: 6, ayah: 24, word: 3, parameter: "fixed", readings: [{ name: "fitnatahum", option: "fixed" }], poemLines: [632, 633],
    bases: [FEH, TEH, NOON, TEH, HEH, MEEM], vowels: ["kasra", null, "fatha", "fatha", "damma", null], doubled: [] },
  { surah: 5, ayah: 97, word: 12, parameter: "fixed", readings: [{ name: "fa-jazāʾu", option: "fixed" }], poemLines: [623, 624, 625],
    bases: [FEH, JEEM, ZAIN, ALEF, HAMZA], vowels: ["fatha", "fatha", "fatha", null, "damma"], doubled: [] },
  { surah: 5, ayah: 97, word: 13, parameter: "fixed", readings: [{ name: "mithli", option: "fixed" }], poemLines: [623, 624, 625],
    bases: [MEEM, THEH, LAM], vowels: ["kasra", null, "kasra"], doubled: [] },
  { surah: 6, ayah: 34, word: 8, parameter: "fixed", readings: [{ name: "yukdhibūnaka", option: "fixed" }], poemLines: [636, 637],
    bases: [YEH, KAF, THAL, BEH, WAW, NOON, KAF], vowels: ["damma", null, "kasra", "damma", null, "fatha", "fatha"], doubled: [] },
  { surah: 6, ayah: 120, word: 21, parameter: "fixed", readings: [{ name: "la-yaḍillūna", option: "fixed" }], poemLines: [662, 663],
    bases: [LAM, YEH, DAD, LAM, WAW, NOON], vowels: ["fatha", "fatha", "kasra", "damma", null, "fatha"], doubled: [3] },
  ...([[6, 123, 2], [49, 12, 23]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "mayyitan", option: "fixed" }] as const, poemLines: [550, 551] as const,
    bases: [MEEM, YEH, TEH, ALEF] as const, vowels: ["fatha", "kasra", null, null] as const,
    tanwins: [null, null, "fath", null] as const, doubled: [1] as const,
  })),
] as const;
