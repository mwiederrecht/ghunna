import { AIN, ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, GHAIN, HAMZA, KAF, LAM, MEEM, NOON, QAF, REH, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's covenant and address readings, al-Wāfī on 564–565. */
export const QALUN_COVENANT_FARSH = [
  { surah: 3, ayah: 78, word: 23, parameter: "fixed", readings: [{ name: "taʿlamūn", option: "fixed" }], poemLines: [563],
    bases: [TEH, AIN, LAM, MEEM, WAW, NOON], vowels: ["fatha", null, "fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 3, ayah: 79, word: 1, parameter: "fixed", readings: [{ name: "yaʾmurukum", option: "fixed" }], poemLines: [564, 565],
    bases: [YEH, ALEF_HAMZA_ABOVE, MEEM, REH, KAF, MEEM], vowels: ["fatha", null, "damma", "damma", "damma", null], doubled: [] },
  { surah: 3, ayah: 80, word: 5, parameter: "fixed", readings: [{ name: "lamā", option: "fixed" }], poemLines: [564, 565],
    bases: [LAM, MEEM, ALEF], vowels: ["fatha", "fatha", null], doubled: [] },
  { surah: 3, ayah: 80, word: 6, parameter: "fixed", readings: [{ name: "ātaynākum", option: "fixed" }], poemLines: [564, 565],
    bases: [HAMZA, ALEF, TEH, YEH, NOON, DAGGER_ALIF, KAF, MEEM], vowels: ["fatha", null, "fatha", null, "fatha", null, "damma", null], doubled: [] },
  { surah: 3, ayah: 82, word: 3, parameter: "fixed", readings: [{ name: "tabghūn", option: "fixed" }], poemLines: [564, 565],
    bases: [TEH, BEH, GHAIN, WAW, NOON], vowels: ["fatha", null, "damma", null, "fatha"], doubled: [] },
] as const;
