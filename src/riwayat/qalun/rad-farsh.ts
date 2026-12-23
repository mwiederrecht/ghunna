import { AIN, ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, GHAIN, KHAH, LAM, NOON, QAF, REH, SAD, SEEN, TEH, THEH, WAW, YEH, ZAIN } from "../../chars.js";

/** Nāfiʿ's al-Raʿd readings, al-Wāfī 787–788 and 796. */
export const QALUN_RAD_FARSH = [
  { surah: 13, ayah: 4, word: 7, parameter: "fixed", readings: [{ name: "wa-zarʿin", option: "fixed" }], poemLines: [787],
    bases: [WAW, ZAIN, REH, AIN], vowels: ["fatha", "fatha", null, null], tanwins: [null, null, null, "kasr"], doubled: [] },
  { surah: 13, ayah: 4, word: 8, parameter: "fixed", readings: [{ name: "wa-nakhīlin", option: "fixed" }], poemLines: [787],
    bases: [WAW, NOON, KHAH, YEH, LAM], vowels: ["fatha", "fatha", "kasra", null, null], tanwins: [null, null, null, null, "kasr"], doubled: [] },
  { surah: 13, ayah: 4, word: 9, parameter: "fixed", readings: [{ name: "ṣinwānin", option: "fixed" }], poemLines: [787],
    bases: [SAD, NOON, WAW, ALEF, NOON], vowels: ["kasra", null, "fatha", null, null], tanwins: [null, null, null, null, "kasr"], doubled: [] },
  { surah: 13, ayah: 4, word: 10, parameter: "fixed", readings: [{ name: "wa-ghayri", option: "fixed" }], poemLines: [787],
    bases: [WAW, GHAIN, YEH, REH], vowels: ["fatha", "fatha", null, "kasra"], doubled: [] },
  { surah: 13, ayah: 4, word: 12, parameter: "fixed", readings: [{ name: "tusqā", option: "fixed" }], poemLines: [788],
    bases: [TEH, SEEN, QAF, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["damma", null, "fatha", null, null], doubled: [] },
  { surah: 13, ayah: 40, word: 4, parameter: "fixed", readings: [{ name: "wa-yuthabbitu", option: "fixed" }], poemLines: [796],
    bases: [WAW, YEH, THEH, BEH, TEH], vowels: ["fatha", "damma", "fatha", "kasra", "damma"], doubled: [3] },
] as const;
