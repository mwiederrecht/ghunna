import { AIN, ALEF, BEH, DAGGER_ALIF, DAL, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SHEEN, TEH, WAW, ZAIN } from "../../chars.js";

/** Nāfiʿ's cited al-Anʿām readings, al-Wāfī 651–667. */
export const QALUN_ANAM_FARSH = [
  ...[23, 129].map((ayah) => ({ surah: 6, ayah, word: 1, parameter: "fixed", readings: [{ name: "naḥshuruhum", option: "fixed" }], poemLines: [667],
    bases: [NOON, HAH, SHEEN, REH, HEH, MEEM], vowels: ["fatha", null, "damma", "damma", "damma", null], doubled: [] } as const)),
  { surah: 6, ayah: 84, word: 7, parameter: "fixed", readings: [{ name: "darajāti", option: "fixed" }], poemLines: [651, 652],
    bases: [DAL, REH, JEEM, DAGGER_ALIF, TEH], vowels: ["fatha", "fatha", "fatha", null, "kasra"], doubled: [] },
  { surah: 12, ayah: 76, word: 25, parameter: "fixed", readings: [{ name: "darajāti", option: "fixed" }], poemLines: [651, 652],
    bases: [DAL, REH, JEEM, DAGGER_ALIF, TEH], vowels: ["fatha", "fatha", "fatha", null, "kasra"], doubled: [] },
  { surah: 6, ayah: 91, word: 5, parameter: "fixed", readings: [{ name: "iqtadih", option: "fixed" }], poemLines: [651, 652, 653],
    bases: [ALEF, QAF, TEH, DAL, HEH], vowels: [null, null, "fatha", "kasra", null], doubled: [], wasl: [0] },
  { surah: 6, ayah: 97, word: 2, parameter: "fixed", readings: [{ name: "wa-jāʿilu", option: "fixed" }], poemLines: [655, 656],
    bases: [WAW, JEEM, DAGGER_ALIF, AIN, LAM], vowels: ["fatha", "fatha", null, "kasra", "damma"], doubled: [] },
  { surah: 6, ayah: 101, word: 5, parameter: "fixed", readings: [{ name: "wa-kharraqū", option: "fixed" }], poemLines: [655, 656],
    bases: [WAW, KHAH, REH, QAF, WAW, ALEF], vowels: ["fatha", "fatha", "fatha", "damma", null, null], doubled: [2] },
  { surah: 6, ayah: 112, word: 11, parameter: "fixed", readings: [{ name: "qibalan", option: "fixed" }], poemLines: [660],
    bases: [QAF, BEH, LAM, ALEF], vowels: ["kasra", "fatha", null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 6, ayah: 115, word: 15, parameter: "fixed", readings: [{ name: "munzalun", option: "fixed" }], poemLines: [662, 663],
    bases: [MEEM, NOON, ZAIN, LAM], vowels: ["damma", null, "fatha", null], tanwins: [null, null, null, "damm"], doubled: [] },
  { surah: 6, ayah: 116, word: 1, parameter: "fixed", readings: [{ name: "kalimātu", option: "fixed" }], poemLines: [661],
    bases: [KAF, LAM, MEEM, DAGGER_ALIF, TEH], vowels: ["fatha", "kasra", "fatha", null, "damma"], doubled: [] },
  { surah: 6, ayah: 126, word: 15, parameter: "fixed", readings: [{ name: "ḥarijan", option: "fixed" }], poemLines: [664, 665],
    bases: [HAH, REH, JEEM, ALEF], vowels: ["fatha", "kasra", null, null], tanwins: [null, null, "fath", null], doubled: [] },
] as const;
