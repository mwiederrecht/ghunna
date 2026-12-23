import { ALEF, DAGGER_ALIF, REH, TAH, YEH_HAMZA } from "../../chars.js";

/** Al-Wāfī on 558: Nāfiʿ reads ṭāʾiran at both cited sites. */
export const QALUN_TAIR = [
  { surah: 3, ayah: 48, word: 25, parameter: "fixed", readings: [{ name: "ṭāʾiran", option: "fixed" }], poemLines: [558],
    bases: [TAH, DAGGER_ALIF, YEH_HAMZA, REH, ALEF], vowels: ["fatha", null, "kasra", null, null],
    tanwins: [null, null, null, "fath", null], doubled: [] },
  { surah: 5, ayah: 112, word: 36, parameter: "fixed", readings: [{ name: "ṭāʾiran", option: "fixed" }], poemLines: [558],
    bases: [TAH, DAGGER_ALIF, YEH_HAMZA, REH, ALEF], vowels: ["fatha", null, "kasra", null, null],
    tanwins: [null, null, null, "fath", null], doubled: [] },
] as const;
