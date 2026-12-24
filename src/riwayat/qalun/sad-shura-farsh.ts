import { AIN, ALEF, ALEF_HAMZA_ABOVE, BEH, DAL, FEH, HAH, HAMZA, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited forms, al-Wāfī 1001, 1004, 1012, 1015–1020. */
export const QALUN_SAD_SHURA_FARSH = [
  { surah: 38, ayah: 45, word: 2, parameter: "fixed", readings: [{ name: "bi-khāliṣati", option: "fixed" }], poemLines: [1001],
    bases: [BEH, KHAH, ALEF, LAM, SAD, TEH_MARBUTA], vowels: ["kasra", "fatha", null, "kasra", "fatha", "kasra"], doubled: [] },
  { surah: 38, ayah: 83, word: 1, parameter: "fixed", readings: [{ name: "fa-l-ḥaqqa", option: "fixed" }], poemLines: [1004],
    bases: [FEH, ALEF, LAM, HAH, QAF], vowels: ["fatha", null, null, "fatha", "fatha"], doubled: [4], wasl: [1] },
  { surah: 40, ayah: 37, word: 2, parameter: "fixed", readings: [{ name: "fa-aṭṭaliʿu", option: "fixed" }], poemLines: [1012],
    bases: [FEH, ALEF_HAMZA_ABOVE, TAH, LAM, AIN], vowels: ["fatha", "fatha", "fatha", "kasra", "damma"], doubled: [2] },
  { surah: 41, ayah: 15, word: 6, parameter: "fixed", readings: [{ name: "naḥsātin", option: "fixed" }], poemLines: [1015],
    bases: [NOON, HAH, SEEN, ALEF, TEH], vowels: ["fatha", null, "fatha", null, null], tanwins: [null, null, null, null, "kasr"], doubled: [] },
  { surah: 41, ayah: 18, word: 1, parameter: "fixed", readings: [{ name: "naḥshuru", option: "fixed" }], poemLines: [1016, 1017],
    bases: [NOON, HAH, SHEEN, REH], vowels: ["fatha", null, "damma", "damma"], doubled: [] },
  { surah: 41, ayah: 18, word: 2, parameter: "fixed", readings: [{ name: "aʿdāʾa", option: "fixed" }], poemLines: [1016, 1017],
    bases: [ALEF_HAMZA_ABOVE, AIN, DAL, ALEF, HAMZA], vowels: ["fatha", null, "fatha", null, "fatha"], doubled: [] },
  { surah: 42, ayah: 28, word: 4, parameter: "fixed", readings: [{ name: "bi-mā", option: "fixed" }], poemLines: [1019],
    bases: [BEH, MEEM, ALEF], vowels: ["kasra", "fatha", null], doubled: [] },
  { surah: 42, ayah: 48, word: 13, parameter: "fixed", readings: [{ name: "yursilu", option: "fixed" }], poemLines: [1020],
    bases: [YEH, REH, SEEN, LAM], vowels: ["damma", null, "kasra", "damma"], doubled: [] },
  { surah: 42, ayah: 48, word: 15, parameter: "fixed", readings: [{ name: "fa-yūḥī", option: "fixed" }], poemLines: [1020],
    bases: [FEH, YEH, WAW, HAH, YEH], vowels: ["fatha", "damma", null, "kasra", null], doubled: [] },
] as const;
