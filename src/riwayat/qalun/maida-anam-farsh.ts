import { AIN, ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, FEH, HAH, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SEEN, TAH, TEH, TEH_MARBUTA, THAL, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's readings in these words, al-Wāfī 626, 631, 634, 641–643. */
export const QALUN_MAIDA_ANAM_FARSH = [
  { surah: 5, ayah: 97, word: 27, parameter: "fixed", readings: [{ name: "kaffāratu", option: "fixed" }], poemLines: [626],
    bases: [KAF, FEH, DAGGER_ALIF, REH, TEH_MARBUTA], vowels: ["fatha", "fatha", null, "fatha", "damma"], doubled: [1] },
  { surah: 5, ayah: 97, word: 28, parameter: "fixed", readings: [{ name: "ṭaʿāmi", option: "fixed" }], poemLines: [626],
    bases: [TAH, AIN, ALEF, MEEM], vowels: ["fatha", "fatha", null, "kasra"], doubled: [] },
  { surah: 5, ayah: 109, word: 11, parameter: "fixed", readings: [{ name: "ustuḥiqqa", option: "fixed" }], poemLines: [627, 628],
    bases: [ALEF, SEEN, TEH, HAH, QAF], vowels: [null, null, "damma", "kasra", "fatha"], doubled: [4], wasl: [0] },
  { surah: 5, ayah: 121, word: 3, parameter: "fixed", readings: [{ name: "yawma", option: "fixed" }], poemLines: [631],
    bases: [YEH, WAW, MEEM], vowels: ["fatha", null, "fatha"], doubled: [] },
  { surah: 6, ayah: 28, word: 10, parameter: "fixed", readings: [{ name: "nukadhdhibu", option: "fixed" }], poemLines: [634],
    bases: [NOON, KAF, THAL, BEH], vowels: ["damma", "fatha", "kasra", "damma"], doubled: [2] },
  { surah: 6, ayah: 28, word: 13, parameter: "fixed", readings: [{ name: "wa-nakūnu", option: "fixed" }], poemLines: [634],
    bases: [WAW, NOON, KAF, WAW, NOON], vowels: ["fatha", "fatha", "damma", null, "damma"], doubled: [] },
  { surah: 6, ayah: 56, word: 3, parameter: "fixed", readings: [{ name: "wa-li-tastabīna", option: "fixed" }], poemLines: [641, 643],
    bases: [WAW, LAM, TEH, SEEN, TEH, BEH, YEH, NOON], vowels: ["fatha", "kasra", "fatha", null, "fatha", "kasra", null, "fatha"], doubled: [] },
  { surah: 6, ayah: 56, word: 4, parameter: "fixed", readings: [{ name: "sabīla", option: "fixed" }], poemLines: [641, 643],
    bases: [SEEN, BEH, YEH, LAM], vowels: ["fatha", "kasra", null, "fatha"], doubled: [] },
  { surah: 6, ayah: 81, word: 3, parameter: "fixed", readings: [{ name: "a-tuḥājjūnī", option: "fixed" }], poemLines: [650],
    bases: [ALEF_HAMZA_ABOVE, TEH, HAH, DAGGER_ALIF, JEEM, WAW, NOON, YEH], vowels: ["fatha", "damma", "fatha", null, "damma", null, "kasra", null], doubled: [4] },
] as const;
