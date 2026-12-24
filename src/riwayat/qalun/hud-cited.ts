import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, BEH, DAGGER_ALIF, DAL, DAD, FEH, LAM, MEEM, NOON, QAF, REH, SEEN, TEH, THAL, WAW, YEH, YEH_HAMZA } from "../../chars.js";

/** Nāfiʿ's cited Yūnus/Hūd forms and the five waṣl readings of isri. */
export const QALUN_HUD_CITED = [
  { surah: 10, ayah: 23, word: 15, parameter: "fixed", readings: [{ name: "matāʿu", option: "fixed" }], poemLines: [746],
    bases: [MEEM, TEH, DAGGER_ALIF, AIN], vowels: ["fatha", "fatha", null, "damma"], doubled: [] },
  { surah: 10, ayah: 88, word: 13, parameter: "fixed", readings: [{ name: "li-yaḍillū", option: "fixed" }], poemLines: [662, 663],
    bases: [LAM, YEH, DAD, LAM, WAW, ALEF], vowels: ["kasra", "fatha", "kasra", "damma", null, null], doubled: [3] },
  { surah: 11, ayah: 65, word: 12, parameter: "fixed", readings: [{ name: "yawmaʾidhin", option: "fixed" }], poemLines: [761],
    bases: [YEH, WAW, MEEM, YEH_HAMZA, THAL], vowels: ["fatha", null, "fatha", "kasra", null], tanwins: [null, null, null, null, "kasr"], doubled: [] },
  { surah: 11, ayah: 70, word: 8, parameter: "fixed", readings: [{ name: "yaʿqūbu", option: "fixed" }], poemLines: [762, 763],
    bases: [YEH, AIN, QAF, WAW, BEH], vowels: ["fatha", null, "damma", null, "damma"], doubled: [] },
  { surah: 11, ayah: 108, word: 2, parameter: "fixed", readings: [{ name: "saʿidū", option: "fixed" }], poemLines: [766],
    bases: [SEEN, AIN, DAL, WAW, ALEF], vowels: ["fatha", "kasra", "damma", null, null], doubled: [] },
  { surah: 11, ayah: 111, word: 0, parameter: "fixed", readings: [{ name: "wa-in", option: "fixed" }], poemLines: [766],
    bases: [WAW, ALEF_HAMZA_BELOW, NOON], vowels: ["fatha", "kasra", null], doubled: [] },
  { surah: 11, ayah: 111, word: 2, parameter: "fixed", readings: [{ name: "lamā", option: "fixed" }], poemLines: [767, 768],
    bases: [LAM, MEEM, ALEF], vowels: ["fatha", "fatha", null], doubled: [] },
  ...([[11, 80, 8], [15, 65, 0], [44, 22, 0]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "fa-sri", option: "fixed" }] as const, poemLines: [765] as const,
    bases: [FEH, ALEF, SEEN, REH] as const, vowels: ["fatha", null, null, "kasra"] as const, doubled: [] as const, wasl: [1] as const,
  })),
  ...([[20, 76, 5], [26, 52, 4]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "isri", option: "fixed" }] as const, poemLines: [765] as const,
    bases: [ALEF, SEEN, REH] as const, vowels: [null, null, "kasra"] as const, doubled: [] as const, wasl: [0] as const,
  })),
  ...([[20, 76, 4], [26, 52, 3]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "ani", option: "fixed" }] as const, poemLines: [765] as const,
    bases: [ALEF_HAMZA_ABOVE, NOON] as const, vowels: ["fatha", "kasra"] as const, doubled: [] as const, linkingFinal: true,
  })),
] as const;
