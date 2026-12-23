import { ALEF, HEH, LAM } from "../../chars.js";

/** Nāfiʿ raises the divine name in Ibrāhīm, al-Wāfī 797–799. Qālūn's
 * verse count places the word at the beginning of verse 3. */
export const QALUN_IBRAHIM_FARSH = [
  { surah: 14, ayah: 3, word: 0, parameter: "fixed", readings: [{ name: "allāhu", option: "fixed" }], poemLines: [797, 798, 799],
    bases: [ALEF, LAM, LAM, HEH], vowels: [null, null, "fatha", "damma"], doubled: [2], wasl: [0] },
] as const;
