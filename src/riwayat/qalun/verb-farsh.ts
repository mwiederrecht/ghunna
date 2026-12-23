import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, BEH, FEH, GHAIN, KHAH, LAM, NOON, QAF, REH, SEEN, TEH, THAL, WAW, YEH } from "../../chars.js";

/** Named verbal readings, cited to al-Wāfī and indexed in Qālūn's count. */
export const QALUN_VERB_FARSH = [
  { surah: 3, ayah: 48, word: 15, parameter: "fixed", readings: [{ name: "innīya", option: "fixed" }], poemLines: [557],
    bases: [ALEF_HAMZA_BELOW, NOON, YEH], vowels: ["kasra", "kasra", "fatha"], doubled: [1],
    yaIdafah: { letter: 2, nextBases: [ALEF_HAMZA_ABOVE, KHAH, LAM, QAF], lines: [390, 391] } },
  { surah: 2, ayah: 283, word: 17, parameter: "fixed", readings: [{ name: "fa-yaghfir", option: "fixed" }], poemLines: [543, 544],
    bases: [FEH, YEH, GHAIN, FEH, REH], vowels: ["fatha", "fatha", null, "kasra", null], doubled: [] },
  { surah: 2, ayah: 283, word: 20, parameter: "fixed", readings: [{ name: "wa-yuʿadhdhib", option: "fixed" }], poemLines: [543, 544],
    bases: [WAW, YEH, AIN, THAL, BEH], vowels: ["fatha", "damma", "fatha", "kasra", null], doubled: [3] },
  { surah: 3, ayah: 133, word: 0, parameter: "fixed", readings: [{ name: "sāriʿū", option: "fixed" }], poemLines: [569],
    bases: [SEEN, ALEF, REH, AIN, WAW, ALEF], vowels: ["fatha", null, "kasra", "damma", null, null], doubled: [] },
  { surah: 3, ayah: 146, word: 3, parameter: "fixed", readings: [{ name: "qutila", option: "fixed" }], poemLines: [570, 571],
    bases: [QAF, TEH, LAM], vowels: ["damma", "kasra", "fatha"], doubled: [] },
] as const;
