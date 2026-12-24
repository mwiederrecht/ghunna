import { AIN, ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAH, HEH, JEEM, KHAH, LAM, MEEM, NOON, QAF, REH, SEEN, SHEEN, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";

/** Nāfiʿ and Qālūn, al-Wāfī 932, 937, 949–950, 957–958, 960. */
export const QALUN_NAML_RUM_FARSH = [
  { surah: 27, ayah: 7, word: 12, parameter: "fixed", readings: [{ name: "bi-shihābi", option: "fixed" }], poemLines: [932],
    bases: [BEH, SHEEN, HEH, ALEF, BEH], vowels: ["kasra", "kasra", "fatha", null, "kasra"], doubled: [] },
  { surah: 27, ayah: 25, word: 11, parameter: "fixed", readings: [{ name: "yukhfūn", option: "fixed" }], poemLines: [937],
    bases: [YEH, KHAH, FEH, WAW, NOON], vowels: ["damma", null, "damma", null, "fatha"], doubled: [] },
  { surah: 27, ayah: 25, word: 13, parameter: "fixed", readings: [{ name: "yuʿlinūn", option: "fixed" }], poemLines: [937],
    bases: [YEH, AIN, LAM, NOON, WAW, NOON], vowels: ["damma", null, "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 28, ayah: 48, word: 20, parameter: "fixed", readings: [{ name: "sāḥirān", option: "fixed" }], poemLines: [949],
    bases: [SEEN, DAGGER_ALIF, HAH, REH, DAGGER_ALIF, NOON], vowels: ["fatha", null, "kasra", "fatha", null, "kasra"], doubled: [] },
  { surah: 28, ayah: 57, word: 13, parameter: "fixed", readings: [{ name: "tujbā", option: "fixed" }], poemLines: [950],
    bases: [TEH, JEEM, BEH, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["damma", null, "fatha", null, null], doubled: [] },
  { surah: 28, ayah: 82, word: 20, parameter: "fixed", readings: [{ name: "la-khusifa", option: "fixed" }], poemLines: [950],
    bases: [LAM, KHAH, SEEN, FEH], vowels: ["fatha", "damma", "kasra", "fatha"], doubled: [] },
  { surah: 29, ayah: 66, word: 3, parameter: "fixed", readings: [{ name: "wa-l-yatamattaʿū", option: "fixed" }], poemLines: [957],
    bases: [WAW, LAM, YEH, TEH, MEEM, TEH, AIN, WAW, ALEF], vowels: ["fatha", null, "fatha", "fatha", "fatha", "fatha", "damma", null, null], doubled: [5] },
  { surah: 30, ayah: 9, word: 2, parameter: "fixed", readings: [{ name: "ʿāqibatu", option: "fixed" }], poemLines: [958],
    bases: [AIN, DAGGER_ALIF, QAF, BEH, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", "damma"], doubled: [] },
  { surah: 30, ayah: 56, word: 2, parameter: "fixed", readings: [{ name: "tanfaʿu", option: "fixed" }], poemLines: [960],
    bases: [TEH, NOON, FEH, AIN], vowels: ["fatha", null, "fatha", "damma"], doubled: [] },
] as const;
