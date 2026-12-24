import { ALEF_HAMZA_ABOVE, MEEM, NOON, WAW } from "../../chars.js";

/** Nāfiʿ's sākin wāw in aw amina, al-Wāfī 690–692. */
export const QALUN_AW_AMINA = [
  { surah: 7, ayah: 97, word: 0, parameter: "fixed", readings: [{ name: "aw", option: "fixed" }], poemLines: [690, 691, 692],
    bases: [ALEF_HAMZA_ABOVE, WAW], vowels: ["fatha", null], doubled: [] },
  { surah: 7, ayah: 97, word: 1, parameter: "fixed", readings: [{ name: "amina", option: "fixed" }], poemLines: [690, 691, 692],
    bases: [ALEF_HAMZA_ABOVE, MEEM, NOON], vowels: ["fatha", "kasra", "fatha"], doubled: [] },
] as const;
