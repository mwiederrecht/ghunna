import { ALEF, ALEF_HAMZA_BELOW, FEH, HEH, KAF, NOON, SMALL_WAW, WAW } from "../../chars.js";

/** Nāfiʿ's cited kasrah forms, al-Wāfī 641–643, 884 and 940. */
export const QALUN_INNA_FARSH = [
  { surah: 6, ayah: 55, word: 24, parameter: "fixed", readings: [{ name: "fa-innahu", option: "fixed" }], poemLines: [641, 642, 643],
    bases: [FEH, ALEF_HAMZA_BELOW, NOON, HEH, SMALL_WAW], vowels: ["fatha", "kasra", "fatha", "damma", null], doubled: [2] },
  { surah: 20, ayah: 116, word: 0, parameter: "fixed", readings: [{ name: "wa-innaka", option: "fixed" }], poemLines: [884],
    bases: [WAW, ALEF_HAMZA_BELOW, NOON, KAF], vowels: ["fatha", "kasra", "fatha", "fatha"], doubled: [2] },
  { surah: 27, ayah: 53, word: 5, parameter: "fixed", readings: [{ name: "innā", option: "fixed" }], poemLines: [940],
    bases: [ALEF_HAMZA_BELOW, NOON, ALEF], vowels: ["kasra", "fatha", null], doubled: [1] },
] as const;
