import { ALEF, ALEF_HAMZA_ABOVE, JEEM, KAF, LAM, MEEM, NOON, TEH, YEH, ZAIN } from "../../chars.js";

/** Nāfiʿ's forms in al-Wāfī 610 and 644–645. */
export const QALUN_NUZZILA_ANJAYTANA = [
  { surah: 4, ayah: 139, word: 1, parameter: "fixed", readings: [{ name: "nuzzila", option: "fixed" }], poemLines: [610],
    bases: [NOON, ZAIN, LAM], vowels: ["damma", "kasra", "fatha"], doubled: [1] },
  { surah: 6, ayah: 64, word: 11, parameter: "fixed", readings: [{ name: "anjaytanā", option: "fixed" }], poemLines: [644],
    bases: [ALEF_HAMZA_ABOVE, NOON, JEEM, YEH, TEH, NOON, ALEF], vowels: ["fatha", null, "fatha", null, "fatha", "fatha", null], doubled: [] },
  { surah: 6, ayah: 65, word: 2, parameter: "fixed", readings: [{ name: "yunjīkum", option: "fixed" }], poemLines: [644, 645],
    bases: [YEH, NOON, JEEM, YEH, KAF, MEEM], vowels: ["damma", null, "kasra", null, "damma", null], doubled: [] },
] as const;
