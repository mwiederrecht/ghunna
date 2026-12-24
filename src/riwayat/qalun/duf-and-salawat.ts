import { AIN, ALEF, ALEF_HAMZA_ABOVE, DAD, DAGGER_ALIF, FEH, KAF, LAM, SAD, TEH, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited forms, al-Wāfī 722–723, 728 and 733–734. */
export const QALUN_DUF_AND_SALAWAT = [
  ...([[8, 67, 7], [30, 53, 16]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "ḍuʿfan", option: "fixed" }] as const,
    poemLines: [722, 723] as const, bases: [DAD, AIN, FEH, ALEF] as const, vowels: ["damma", null, null, null] as const,
    tanwins: [null, null, "fath", null] as const, doubled: [] as const,
  })),
  ...([4, 9] as const).map((word) => ({ surah: 30, ayah: 53, word, parameter: "fixed" as const,
    readings: [{ name: "ḍuʿfin", option: "fixed" }] as const, poemLines: [722, 723] as const,
    bases: [DAD, AIN, FEH] as const, vowels: ["damma", null, null] as const, tanwins: [null, null, "kasr"] as const, doubled: [] as const,
  })),
  { surah: 9, ayah: 37, word: 5, parameter: "fixed", readings: [{ name: "yaḍillu", option: "fixed" }], poemLines: [728],
    bases: [YEH, DAD, LAM], vowels: ["fatha", "kasra", "damma"], doubled: [2] },
  { surah: 9, ayah: 104, word: 10, parameter: "fixed", readings: [{ name: "ṣalawātika", option: "fixed" }], poemLines: [733, 734],
    bases: [SAD, LAM, WAW, DAGGER_ALIF, TEH, KAF], vowels: ["fatha", "fatha", "fatha", null, "kasra", "fatha"], doubled: [] },
  { surah: 11, ayah: 87, word: 2, parameter: "fixed", readings: [{ name: "a-ṣalawātuka", option: "fixed" }], poemLines: [733, 734],
    bases: [ALEF_HAMZA_ABOVE, SAD, LAM, WAW, DAGGER_ALIF, TEH, KAF], vowels: ["fatha", "fatha", "fatha", "fatha", null, "damma", "fatha"], doubled: [] },
] as const;
