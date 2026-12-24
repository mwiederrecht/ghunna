import { AIN, ALEF, BEH, DAL, HAH, HEH, JEEM, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SMALL_YEH, TEH_MARBUTA, THAL, WAW, YEH, ZAIN } from "../../chars.js";

/** Nāfiʿ's cited nominal readings; the site indices are Madanī word indices. */
export const QALUN_NOMINAL_FARSH = [
  { surah: 6, ayah: 142, word: 24, parameter: "fixed", readings: [{ name: "ḥiṣādihī", option: "fixed" }], poemLines: [675, 676],
    bases: [HAH, SAD, ALEF, DAL, HEH, SMALL_YEH], vowels: ["kasra", "fatha", null, "kasra", "kasra", null], doubled: [] },
  { surah: 7, ayah: 164, word: 14, parameter: "fixed", readings: [{ name: "maʿdhiratun", option: "fixed" }], poemLines: [702, 703],
    bases: [MEEM, AIN, THAL, REH, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 6, ayah: 163, word: 1, parameter: "fixed", readings: [{ name: "qayyiman", option: "fixed" }], poemLines: [679, 680],
    bases: [QAF, YEH, MEEM, ALEF], vowels: ["fatha", "kasra", null, null], tanwins: [null, null, "fath", null], doubled: [1] },
  { surah: 18, ayah: 89, word: 7, parameter: "fixed", readings: [{ name: "al-suddayni", option: "fixed" }], poemLines: [851],
    bases: [ALEF, LAM, SEEN, DAL, YEH, NOON], vowels: [null, null, "damma", "fatha", null, "kasra"], doubled: [2, 3], wasl: [0] },
  { surah: 28, ayah: 32, word: 13, parameter: "fixed", readings: [{ name: "al-rahabi", option: "fixed" }], poemLines: [947],
    bases: [ALEF, LAM, REH, HEH, BEH], vowels: [null, null, "fatha", "fatha", "kasra"], doubled: [2], wasl: [0] },
  { surah: 16, ayah: 12, word: 6, parameter: "fixed", readings: [{ name: "wa-l-nujūma", option: "fixed" }], poemLines: [687, 688, 689],
    bases: [WAW, ALEF, LAM, NOON, JEEM, WAW, MEEM], vowels: ["fatha", null, null, "damma", "damma", null, "fatha"], doubled: [3], wasl: [1] },
  { surah: 74, ayah: 5, word: 0, parameter: "fixed", readings: [{ name: "wa-l-rijza", option: "fixed" }], poemLines: [1090, 1091],
    bases: [WAW, ALEF, LAM, REH, JEEM, ZAIN], vowels: ["fatha", null, null, "kasra", null, "fatha"], doubled: [3], wasl: [1] },
] as const;
