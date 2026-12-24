import { ALEF, ALEF_HAMZA_BELOW, HEH, MEEM, NOON, SMALL_WAW, WAW } from "../../chars.js";

/** Al-Wāfī 1084–1085: Nāfiʿ reads these forms with initial kasrah. */
export const QALUN_JINN_INA = [
  ...[5, 8, 9, 10, 11, 12, 13, 14].map((ayah) => ({ surah: 72, ayah, word: 0, parameter: "fixed" as const,
    readings: [{ name: "wa-innā", option: "fixed" }] as const, poemLines: [1084] as const,
    bases: [WAW, ALEF_HAMZA_BELOW, NOON, ALEF] as const, vowels: ["fatha", "kasra", "fatha", null] as const, doubled: [2] as const })),
  ...[3, 4, 6, 19].map((ayah) => ({ surah: 72, ayah, word: 0, parameter: "fixed" as const,
    readings: [{ name: "wa-innahu", option: "fixed" }] as const, poemLines: [ayah === 19 ? 1085 : 1084] as const,
    bases: [WAW, ALEF_HAMZA_BELOW, NOON, HEH, SMALL_WAW] as const, vowels: ["fatha", "kasra", "fatha", "damma", null] as const, doubled: [2] as const })),
  { surah: 72, ayah: 7, word: 0, parameter: "fixed", readings: [{ name: "wa-innahum", option: "fixed" }], poemLines: [1084],
    bases: [WAW, ALEF_HAMZA_BELOW, NOON, HEH, MEEM], vowels: ["fatha", "kasra", "fatha", "damma", null], doubled: [2] },
] as const;
