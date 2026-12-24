import { ALEF, NOON, REH, SHEEN } from "../../chars.js";

/** The three cited occurrences of nushuran, al-Wāfī 687–689. */
export const QALUN_NUSHUR_FARSH = [
  { surah: 7, ayah: 56, word: 4, parameter: "fixed", readings: [{ name: "nushuran", option: "fixed" }], poemLines: [687, 688, 689],
    bases: [NOON, SHEEN, REH, ALEF], vowels: ["damma", "damma", null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 25, ayah: 48, word: 4, parameter: "fixed", readings: [{ name: "nushuran", option: "fixed" }], poemLines: [687, 688, 689],
    bases: [NOON, SHEEN, REH, ALEF], vowels: ["damma", "damma", null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 27, ayah: 65, word: 9, parameter: "fixed", readings: [{ name: "nushuran", option: "fixed" }], poemLines: [687, 688, 689],
    bases: [NOON, SHEEN, REH, ALEF], vowels: ["damma", "damma", null, null], tanwins: [null, null, "fath", null], doubled: [] },
] as const;
