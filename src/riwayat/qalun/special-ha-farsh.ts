import { AIN, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, HEH, LAM, NOON, SEEN, YEH } from "../../chars.js";

/** Nāfiʿ's kasrah in ansānihi and ʿalayhi, al-Wāfī 844. */
export const QALUN_SPECIAL_HA_FARSH = [
  { surah: 18, ayah: 62, word: 10, parameter: "fixed", readings: [{ name: "ansānihi", option: "fixed" }], poemLines: [844],
    bases: [ALEF_HAMZA_ABOVE, NOON, SEEN, YEH, DAGGER_ALIF, NOON, YEH, HEH],
    soundBases: [ALEF_HAMZA_ABOVE, NOON, SEEN, ALEF_MAKSURA, DAGGER_ALIF, NOON, YEH, HEH],
    vowels: ["fatha", null, "fatha", null, null, "kasra", null, "kasra"], doubled: [] },
  { surah: 48, ayah: 10, word: 20, parameter: "fixed", readings: [{ name: "ʿalayhi", option: "fixed" }], poemLines: [844],
    bases: [AIN, LAM, YEH, HEH], vowels: ["fatha", "fatha", null, "kasra"], doubled: [] },
] as const;
