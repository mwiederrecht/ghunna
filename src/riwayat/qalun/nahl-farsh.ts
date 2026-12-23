import { AIN, ALEF_MAKSURA, DAGGER_ALIF, DAL, FEH, HEH, KAF, MEEM, NOON, QAF, REH, SEEN, SHEEN, TAH, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's forms in al-Naḥl and the parallel al-Muʾminūn word; al-Wāfī 808–812. */
export const QALUN_NAHL_FARSH = [
  { surah: 16, ayah: 20, word: 1, parameter: "fixed", readings: [{ name: "tadʿūn", option: "fixed" }], poemLines: [808],
    bases: [TEH, DAL, AIN, WAW, NOON], vowels: ["fatha", null, "damma", null, "fatha"], doubled: [] },
  { surah: 16, ayah: 27, word: 9, parameter: "fixed", readings: [{ name: "tushāqqūni", option: "fixed" }], poemLines: [809],
    bases: [TEH, SHEEN, DAGGER_ALIF, QAF, WAW, NOON], vowels: ["damma", "fatha", null, "damma", null, "kasra"], doubled: [3] },
  { surah: 16, ayah: 37, word: 7, parameter: "fixed", readings: [{ name: "yuhdā", option: "fixed" }], poemLines: [810],
    bases: [YEH, HEH, DAL, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["damma", null, "fatha", null, null], doubled: [] },
  { surah: 16, ayah: 62, word: 16, parameter: "fixed", readings: [{ name: "mufriṭūn", option: "fixed" }], poemLines: [811],
    bases: [MEEM, FEH, REH, TAH, WAW, NOON], vowels: ["damma", null, "kasra", "damma", null, "fatha"], doubled: [] },
  ...[[16, 66], [23, 21]].map(([surah, ayah]) => ({ surah: surah!, ayah: ayah!, word: 5, parameter: "fixed",
    readings: [{ name: "nasqīkum", option: "fixed" }], poemLines: [812],
    bases: [NOON, SEEN, QAF, YEH, KAF, MEEM], vowels: ["fatha", null, "kasra", null, "damma", null], doubled: [] } as const)),
] as const;
