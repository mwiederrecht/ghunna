import { AIN, ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, FEH, HAMZA, HEH, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, TEH_MARBUTA, THAL, YEH } from "../../chars.js";

/** Nāfiʿ's al-Aʿrāf readings, al-Wāfī 684–710. */
export const QALUN_ARAF_FARSH = [
  { surah: 7, ayah: 30, word: 18, parameter: "fixed", readings: [{ name: "khāliṣatun", option: "fixed" }], poemLines: [684, 685],
    bases: [KHAH, ALEF, LAM, SAD, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 7, ayah: 104, word: 1, parameter: "fixed", readings: [{ name: "ʿalayya", option: "fixed" }], poemLines: [693],
    bases: [AIN, LAM, YEH], vowels: ["fatha", "fatha", "fatha"], doubled: [2],
    yaIdafah: { letter: 2, nextBases: [ALEF_HAMZA_ABOVE, NOON], lines: [693] } },
  { surah: 7, ayah: 116, word: 8, parameter: "fixed", readings: [{ name: "talaqqafu", option: "fixed" }], poemLines: [694, 696],
    bases: [TEH, LAM, QAF, FEH], vowels: ["fatha", "fatha", "fatha", "damma"], doubled: [2] },
  { surah: 7, ayah: 126, word: 14, parameter: "fixed", readings: [{ name: "sa-naqtulu", option: "fixed" }], poemLines: [694, 696],
    bases: [SEEN, NOON, QAF, TEH, LAM], vowels: ["fatha", "fatha", null, "damma", "damma"], doubled: [] },
  { surah: 7, ayah: 161, word: 17, parameter: "fixed", readings: [{ name: "khaṭīʾātukum", option: "fixed" }], poemLines: [702, 703],
    bases: [KHAH, TAH, YEH, HAMZA, DAGGER_ALIF, TEH, KAF, MEEM], vowels: ["fatha", "kasra", null, "fatha", null, "damma", "damma", null], doubled: [] },
  { surah: 7, ayah: 165, word: 14, parameter: "fixed", readings: [{ name: "bīsin", option: "fixed" }], poemLines: [704, 705],
    bases: [BEH, YEH, SEEN], vowels: ["kasra", null, null], tanwins: [null, null, "kasr"], doubled: [] },
  { surah: 7, ayah: 172, word: 8, parameter: "fixed", readings: [{ name: "dhurriyyātihim", option: "fixed" }], poemLines: [706, 707],
    bases: [THAL, REH, YEH, DAGGER_ALIF, TEH, HEH, MEEM], vowels: ["damma", "kasra", "fatha", null, "kasra", "kasra", null], doubled: [1, 2] },
  { surah: 7, ayah: 190, word: 5, parameter: "fixed", readings: [{ name: "shirkan", option: "fixed" }], poemLines: [710],
    bases: [SHEEN, REH, KAF, ALEF], vowels: ["kasra", null, null, null], tanwins: [null, null, "fath", null], doubled: [] },
] as const;
