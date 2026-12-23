import { ALEF, BEH, DAGGER_ALIF, FEH, GHAIN, HEH, JEEM, KAF, LAM, NOON, TEH, THAL, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited Yūsuf readings, al-Wāfī 773–784. */
export const QALUN_YUSUF_FARSH = [
  ...[[10, 8], [15, 7]].map(([ayah, word]) => ({ surah: 12, ayah: ayah!, word: word!, parameter: "fixed",
    readings: [{ name: "ghayābāti", option: "fixed" }], poemLines: [773, 774],
    bases: [GHAIN, YEH, DAGGER_ALIF, BEH, DAGGER_ALIF, TEH], vowels: ["fatha", "fatha", null, "fatha", null, "kasra"], doubled: [] } as const)),
  { surah: 12, ayah: 23, word: 10, parameter: "fixed", readings: [{ name: "hīta", option: "fixed" }], poemLines: [777],
    bases: [HEH, YEH, TEH], vowels: ["kasra", null, "fatha"], doubled: [] },
  { surah: 12, ayah: 62, word: 1, parameter: "fixed", readings: [{ name: "li-fityatihi", option: "fixed" }], poemLines: [781],
    bases: [LAM, FEH, TEH, YEH, TEH, HEH], vowels: ["kasra", "kasra", null, "fatha", "kasra", "kasra"], doubled: [] },
  { surah: 12, ayah: 110, word: 7, parameter: "fixed", readings: [{ name: "kudhdhibū", option: "fixed" }], poemLines: [784],
    bases: [KAF, THAL, BEH, WAW, ALEF], vowels: ["damma", "kasra", "damma", null, null], doubled: [1] },
  { surah: 12, ayah: 110, word: 10, parameter: "fixed", readings: [{ name: "fa-nunjī", option: "fixed" }], poemLines: [784],
    bases: [FEH, NOON, NOON, JEEM, YEH], vowels: ["fatha", "damma", null, "kasra", null], doubled: [] },
] as const;
