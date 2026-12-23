import { AIN, BEH, DAL, GHAIN, HAH, HEH, JEEM, KHAH, LAM, MEEM, NOON, SEEN, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's Āl ʿImrān and al-Nisāʾ forms, al-Wāfī 575–592. */
export const QALUN_IMRAN_LATER_FARSH = [
  { surah: 3, ayah: 157, word: 13, parameter: "fixed", readings: [{ name: "tajmaʿūn", option: "fixed" }], poemLines: [575],
    bases: [TEH, JEEM, MEEM, AIN, WAW, NOON], vowels: ["fatha", null, "fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 3, ayah: 161, word: 4, parameter: "fixed", readings: [{ name: "yughalla", option: "fixed" }], poemLines: [575],
    bases: [YEH, GHAIN, LAM], vowels: ["damma", "fatha", "fatha"], doubled: [2] },
  { surah: 3, ayah: 188, word: 1, parameter: "fixed", readings: [{ name: "yaḥsibanna", option: "fixed" }], poemLines: [538, 583, 584],
    bases: [YEH, HAH, SEEN, BEH, NOON], vowels: ["fatha", null, "kasra", "fatha", "fatha"], doubled: [4] },
  { surah: 4, ayah: 13, word: 7, parameter: "fixed", readings: [{ name: "nudkhilhu", option: "fixed" }], poemLines: [592],
    bases: [NOON, DAL, KHAH, LAM, HEH], vowels: ["damma", null, "kasra", null, "damma"], doubled: [] },
] as const;
