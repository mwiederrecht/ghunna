import { AIN, ALEF, BEH, FEH, HEH, KAF, LAM, MEEM, NOON, QAF, REH, THEH } from "../../chars.js";

/** Nāfiʿ's cited al-Kahf forms, al-Wāfī 834–843. */
export const QALUN_KAHF_FARSH = [
  { surah: 18, ayah: 16, word: 18, parameter: "fixed", readings: [{ name: "marfiqan", option: "fixed" }], poemLines: [834, 835],
    bases: [MEEM, REH, FEH, QAF, ALEF], vowels: ["fatha", null, "kasra", null, null], tanwins: [null, null, null, "fath", null], doubled: [] },
  { surah: 18, ayah: 34, word: 2, parameter: "fixed", readings: [{ name: "thumurun", option: "fixed" }], poemLines: [838],
    bases: [THEH, MEEM, REH], vowels: ["damma", "damma", null], tanwins: [null, null, "damm"], doubled: [] },
  { surah: 18, ayah: 35, word: 22, parameter: "fixed", readings: [{ name: "minhumā", option: "fixed" }], poemLines: [839],
    bases: [MEEM, NOON, HEH, MEEM, ALEF], vowels: ["kasra", null, "damma", "fatha", null], doubled: [] },
  { surah: 18, ayah: 43, word: 8, parameter: "fixed", readings: [{ name: "ʿuquban", option: "fixed" }], poemLines: [841, 842],
    bases: [AIN, QAF, BEH, ALEF], vowels: ["damma", "damma", null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 18, ayah: 58, word: 6, parameter: "fixed", readings: [{ name: "li-muhlakihim", option: "fixed" }], poemLines: [843],
    bases: [LAM, MEEM, HEH, LAM, KAF, HEH, MEEM], vowels: ["kasra", "damma", null, "fatha", "kasra", "kasra", null], doubled: [] },
] as const;
