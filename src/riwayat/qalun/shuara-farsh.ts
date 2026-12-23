import { ALEF, DAGGER_ALIF, FEH, HAH, KAF, LAM, NOON, REH, TEH, THAL, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's al-Furqān and al-Shuʿarāʾ forms, al-Wāfī 925–930. */
export const QALUN_SHUARA_FARSH = [
  { surah: 25, ayah: 74, word: 7, parameter: "fixed", readings: [{ name: "wa-dhurriyyātinā", option: "fixed" }], poemLines: [925, 926],
    bases: [WAW, THAL, REH, YEH, DAGGER_ALIF, TEH, NOON, ALEF], vowels: ["fatha", "damma", "kasra", "fatha", null, "kasra", "fatha", null], doubled: [2, 3] },
  { surah: 26, ayah: 56, word: 2, parameter: "fixed", readings: [{ name: "ḥadhirūn", option: "fixed" }], poemLines: [927, 928],
    bases: [HAH, THAL, REH, WAW, NOON], vowels: ["fatha", "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 26, ayah: 216, word: 0, parameter: "fixed", readings: [{ name: "fa-tawakkal", option: "fixed" }], poemLines: [930],
    bases: [FEH, TEH, WAW, KAF, LAM], vowels: ["fatha", "fatha", "fatha", "fatha", null], doubled: [3] },
] as const;
