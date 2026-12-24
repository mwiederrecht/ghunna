import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, DAL, GHAIN, KHAH, LAM, MEEM, NOON, REH, SEEN, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's readings in al-Wāfī 598, 600 and 605. */
export const QALUN_NISA_MORE_VOWELS = [
  { surah: 4, ayah: 42, word: 7, parameter: "fixed", readings: [{ name: "tassawwā", option: "fixed" }], poemLines: [600],
    bases: [TEH, SEEN, WAW, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["fatha", "fatha", "fatha", null, null], doubled: [1, 2] },
  { surah: 4, ayah: 94, word: 5, parameter: "fixed", readings: [{ name: "ghayra", option: "fixed" }], poemLines: [605],
    bases: [GHAIN, YEH, REH], vowels: ["fatha", null, "fatha"], doubled: [] },
  { surah: 22, ayah: 57, word: 1, parameter: "fixed", readings: [{ name: "madkhalan", option: "fixed" }], poemLines: [598],
    bases: [MEEM, DAL, KHAH, LAM, ALEF], vowels: ["fatha", null, "fatha", null, null], tanwins: [null, null, null, "fath", null], doubled: [] },
] as const;
