import { AIN, BEH, DAGGER_ALIF, FEH, KAF, LAM, MEEM, NOON, TEH, YEH } from "../../chars.js";

/** Al-Wāfī on Shāṭibiyyah 756–758. All indices use Qālūn's verse count. */
export const QALUN_BUNAYYA_FARSH = [
  ...[[11, 42, 12], [12, 5, 1], [31, 12, 6], [31, 15, 0], [31, 16, 0], [37, 102, 5]].map(([surah, ayah, word]) => ({
    surah: surah!, ayah: ayah!, word: word!, parameter: "fixed", readings: [{ name: "yā-bunayyi", option: "fixed" }], poemLines: [756, 757, 758],
    bases: [YEH, DAGGER_ALIF, BEH, NOON, YEH], vowels: ["fatha", null, "damma", "fatha", "kasra"], doubled: [4] } as const)),
  ...[[11, 40, 10], [23, 27, 15]].map(([surah, ayah, word]) => ({
    surah: surah!, ayah: ayah!, word: word!, parameter: "fixed", readings: [{ name: "kulli", option: "fixed" }], poemLines: [756],
    bases: [KAF, LAM], vowels: ["damma", "kasra"], doubled: [1] } as const)),
  { surah: 11, ayah: 28, word: 13, parameter: "fixed", readings: [{ name: "fa-ʿamiyat", option: "fixed" }], poemLines: [756, 757],
    bases: [FEH, AIN, MEEM, YEH, TEH], vowels: ["fatha", "fatha", "kasra", "fatha", null], doubled: [] },
] as const;
