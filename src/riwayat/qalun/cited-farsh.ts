import { ALEF, DAD, DAGGER_ALIF, DAL, FEH, HAH, HEH, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";

/** Al-Wāfī on the cited lines; word indices use Qālūn's Madani count. */
export const QALUN_CITED_FARSH = [
  { surah: 2, ayah: 270, word: 12, parameter: "fixed", readings: [{ name: "wa-nukaffir", option: "fixed" }], poemLines: [537],
    bases: [WAW, NOON, KAF, FEH, REH], vowels: ["fatha", "damma", "fatha", "kasra", null], doubled: [3] },
  { surah: 2, ayah: 279, word: 6, parameter: "fixed", readings: [{ name: "maysurah", option: "fixed" }], poemLines: [539],
    bases: [MEEM, YEH, SEEN, REH, TEH_MARBUTA], vowels: ["fatha", null, "damma", "fatha", null], tanwins: [null, null, null, null, "kasr"], doubled: [] },
  { surah: 2, ayah: 279, word: 8, parameter: "fixed", readings: [{ name: "taṣṣaddaqū", option: "fixed" }], poemLines: [540],
    bases: [TEH, SAD, DAL, QAF, WAW, ALEF], vowels: ["fatha", "fatha", "fatha", "damma", null, null], doubled: [1, 2] },
  { surah: 2, ayah: 281, word: 98, parameter: "fixed", readings: [{ name: "tijāratun", option: "fixed" }], poemLines: [542],
    bases: [TEH, JEEM, DAGGER_ALIF, REH, TEH_MARBUTA], vowels: ["kasra", "fatha", null, "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 2, ayah: 281, word: 99, parameter: "fixed", readings: [{ name: "ḥāḍiratun", option: "fixed" }], poemLines: [542],
    bases: [HAH, ALEF, DAD, REH, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 3, ayah: 13, word: 14, parameter: "fixed", readings: [{ name: "tarawnahum", option: "fixed" }], poemLines: [547],
    bases: [TEH, REH, WAW, NOON, HEH, MEEM], vowels: ["fatha", "fatha", null, "fatha", "damma", null], doubled: [] },
  { surah: 3, ayah: 37, word: 7, parameter: "fixed", readings: [{ name: "wa-kafalahā", option: "fixed" }], poemLines: [552],
    bases: [WAW, KAF, FEH, LAM, HEH, ALEF], vowels: ["fatha", "fatha", "fatha", "fatha", "fatha", null], doubled: [] },
  { surah: 3, ayah: 56, word: 5, parameter: "fixed", readings: [{ name: "fa-nuwaffīhim", option: "fixed" }], poemLines: [558],
    bases: [FEH, NOON, WAW, FEH, YEH, HEH, MEEM], vowels: ["fatha", "damma", "fatha", "kasra", null, "kasra", null], doubled: [3] },
] as const;
