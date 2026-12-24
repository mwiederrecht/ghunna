import { AIN, ALEF, ALEF_HAMZA_BELOW, ALEF_MAKSURA, DAGGER_ALIF, DAL, FEH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SMALL_WAW, TEH, TEH_MARBUTA, THAL, WAW, YEH, ZAIN } from "../../chars.js";

/** Nāfiʿ's cited forms, al-Wāfī 961–962, 970–974 and 978–980. */
export const QALUN_LUQMAN_SABA_FARSH = [
  { surah: 31, ayah: 5, word: 12, parameter: "fixed", readings: [{ name: "wa-yattakhidhuhā", option: "fixed" }], poemLines: [961],
    bases: [WAW, YEH, TEH, KHAH, THAL, HEH, ALEF], vowels: ["fatha", "fatha", "fatha", "kasra", "damma", "fatha", null], doubled: [2] },
  { surah: 31, ayah: 17, word: 1, parameter: "fixed", readings: [{ name: "tuṣāʿir", option: "fixed" }], poemLines: [961],
    bases: [TEH, SAD, DAGGER_ALIF, AIN, REH], vowels: ["damma", "fatha", null, "kasra", null], doubled: [] },
  { surah: 31, ayah: 19, word: 14, parameter: "fixed", readings: [{ name: "niʿamahu", option: "fixed" }], poemLines: [962],
    bases: [NOON, AIN, MEEM, HEH, SMALL_WAW], vowels: ["kasra", "fatha", "fatha", "damma", null], doubled: [] },
  { surah: 33, ayah: 13, word: 7, parameter: "fixed", readings: [{ name: "maqāma", option: "fixed" }], poemLines: [970],
    bases: [MEEM, QAF, ALEF, MEEM], vowels: ["fatha", "fatha", null, "fatha"], doubled: [] },
  ...([{ surah: 33, ayah: 21, word: 6 }, { surah: 60, ayah: 4, word: 3 }, { surah: 60, ayah: 6, word: 4 }].map((site) => ({
    ...site, parameter: "fixed" as const, readings: [{ name: "iswatun", option: "fixed" }] as const, poemLines: [971, 972] as const,
    bases: [ALEF_HAMZA_BELOW, SEEN, WAW, TEH_MARBUTA], vowels: ["kasra", null, "fatha", null] as const,
    tanwins: [null, null, null, "damm"] as const, doubled: [] as const,
  }))),
  { surah: 33, ayah: 33, word: 0, parameter: "fixed", readings: [{ name: "wa-qarna", option: "fixed" }], poemLines: [973],
    bases: [WAW, QAF, REH, NOON], vowels: ["fatha", "fatha", null, "fatha"], doubled: [] },
  { surah: 33, ayah: 36, word: 11, parameter: "fixed", readings: [{ name: "takūna", option: "fixed" }], poemLines: [973, 974],
    bases: [TEH, KAF, WAW, NOON], vowels: ["fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 34, ayah: 15, word: 4, parameter: "fixed", readings: [{ name: "masākinihim", option: "fixed" }], poemLines: [978],
    bases: [MEEM, SEEN, DAGGER_ALIF, KAF, NOON, HEH, MEEM], vowels: ["fatha", "fatha", null, "kasra", "kasra", "kasra", null], doubled: [] },
  { surah: 34, ayah: 17, word: 5, parameter: "fixed", readings: [{ name: "yujāzā", option: "fixed" }], poemLines: [979],
    bases: [YEH, JEEM, DAGGER_ALIF, ZAIN, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["damma", "fatha", null, "fatha", null, null], doubled: [] },
  { surah: 34, ayah: 17, word: 7, parameter: "fixed", readings: [{ name: "al-kafūru", option: "fixed" }], poemLines: [979],
    bases: [ALEF, LAM, KAF, FEH, WAW, REH], vowels: [null, null, "fatha", "damma", null, "damma"], doubled: [], wasl: [0] },
  { surah: 34, ayah: 20, word: 1, parameter: "fixed", readings: [{ name: "ṣadaqa", option: "fixed" }], poemLines: [980],
    bases: [SAD, DAL, QAF], vowels: ["fatha", "fatha", "fatha"], doubled: [] },
] as const;
