import { ALEF, ALEF_HAMZA_ABOVE, BEH, DAD, GHAIN, HEH, LAM, NOON } from "../../chars.js";

/** Nāfiʿ's an-ghaḍiba llāhu, al-Wāfī 912–914. */
export const QALUN_NUR_GHADIBA = [
  { surah: 24, ayah: 9, word: 1, parameter: "fixed", readings: [{ name: "an", option: "fixed" }], poemLines: [912, 913, 914],
    bases: [ALEF_HAMZA_ABOVE, NOON], vowels: ["fatha", null], doubled: [] },
  { surah: 24, ayah: 9, word: 2, parameter: "fixed", readings: [{ name: "ghaḍiba", option: "fixed" }], poemLines: [912, 913, 914],
    bases: [GHAIN, DAD, BEH], vowels: ["fatha", "kasra", "fatha"], doubled: [] },
  { surah: 24, ayah: 9, word: 3, parameter: "fixed", readings: [{ name: "allāhu", option: "fixed" }], poemLines: [912, 913, 914],
    bases: [ALEF, LAM, LAM, HEH], vowels: [null, null, "fatha", "damma"], doubled: [2], wasl: [0] },
] as const;
