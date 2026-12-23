import { AIN, DAGGER_ALIF, DAL, FEH } from "../../chars.js";

/** Al-Wāfī on 518: Nāfiʿ reads difāʿ at these two positions. */
export const QALUN_DIFAA = [
  { surah: 2, ayah: 249, word: 14, parameter: "fixed", readings: [{ name: "difāʿu", option: "fixed" }], poemLines: [518],
    bases: [DAL, FEH, DAGGER_ALIF, AIN], vowels: ["kasra", "fatha", null, "damma"], doubled: [] },
  { surah: 22, ayah: 38, word: 12, parameter: "fixed", readings: [{ name: "difāʿu", option: "fixed" }], poemLines: [518],
    bases: [DAL, FEH, DAGGER_ALIF, AIN], vowels: ["kasra", "fatha", null, "damma"], doubled: [] },
] as const;
