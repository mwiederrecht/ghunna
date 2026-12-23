import { AIN, ALEF, DAD, FEH, HAH, HEH, JEEM, KAF, LAM, MEEM, NOON, REH, SEEN, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited Āl ʿImrān forms, al-Wāfī 564–569. */
export const QALUN_IMRAN_FARSH = [
  { surah: 3, ayah: 82, word: 13, parameter: "fixed", readings: [{ name: "turjaʿūn", option: "fixed" }], poemLines: [564, 565],
    bases: [TEH, REH, JEEM, AIN, WAW, NOON], vowels: ["damma", null, "fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 3, ayah: 97, word: 12, parameter: "fixed", readings: [{ name: "ḥajju", option: "fixed" }], poemLines: [566],
    bases: [HAH, JEEM], vowels: ["fatha", "damma"], doubled: [1] },
  { surah: 3, ayah: 115, word: 1, parameter: "fixed", readings: [{ name: "tafʿalū", option: "fixed" }], poemLines: [566],
    bases: [TEH, FEH, AIN, LAM, WAW, ALEF], vowels: ["fatha", null, "fatha", "damma", null, null], doubled: [] },
  { surah: 3, ayah: 115, word: 5, parameter: "fixed", readings: [{ name: "tukfarūhu", option: "fixed" }], poemLines: [566],
    bases: [TEH, KAF, FEH, REH, WAW, HEH], vowels: ["damma", null, "fatha", "damma", null, "damma"], doubled: [] },
  { surah: 3, ayah: 120, word: 13, parameter: "fixed", readings: [{ name: "yaḍirkum", option: "fixed" }], poemLines: [567],
    bases: [YEH, DAD, REH, KAF, MEEM], vowels: ["fatha", "kasra", null, "damma", null], doubled: [] },
  { surah: 3, ayah: 125, word: 14, parameter: "fixed", readings: [{ name: "musawwamīn", option: "fixed" }], poemLines: [569],
    bases: [MEEM, SEEN, WAW, MEEM, YEH, NOON], vowels: ["damma", "fatha", "fatha", "kasra", null, "fatha"], doubled: [2] },
] as const;
