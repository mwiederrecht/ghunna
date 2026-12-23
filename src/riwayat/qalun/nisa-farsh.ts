import { AIN, ALEF, DAGGER_ALIF, DAL, MEEM, QAF, SAD, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's fixed readings in these al-Nisāʾ words (al-Wāfī 588–599). */
export const QALUN_NISA_FARSH = [
  { surah: 4, ayah: 5, word: 8, parameter: "fixed", readings: [{ name: "qiyaman", option: "fixed" }], poemLines: [588],
    bases: [QAF, YEH, MEEM, ALEF], vowels: ["kasra", "fatha", null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 4, ayah: 12, word: 76, parameter: "fixed", readings: [{ name: "yūṣī", option: "fixed" }], poemLines: [589],
    bases: [YEH, WAW, SAD, YEH], vowels: ["damma", null, "kasra", null], doubled: [] },
  { surah: 4, ayah: 33, word: 8, parameter: "fixed", readings: [{ name: "ʿāqadat", option: "fixed" }], poemLines: [599],
    bases: [AIN, DAGGER_ALIF, QAF, DAL, TEH], vowels: ["fatha", null, "fatha", "fatha", null], doubled: [] },
] as const;
