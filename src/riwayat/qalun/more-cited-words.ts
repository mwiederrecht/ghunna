import { ALEF, BEH, DAGGER_ALIF, DAL, GHAIN, HAH, KAF, LAM, MEEM, REH, SEEN, SHEEN, TEH, WAW, YEH } from "../../chars.js";

/** Further Nāfiʿ forms with case, number or consonant differences. */
export const QALUN_MORE_CITED_WORDS = [
  { surah: 7, ayah: 25, word: 9, parameter: "fixed", readings: [{ name: "wa-libāsa", option: "fixed" }], poemLines: [682, 683],
    bases: [WAW, LAM, BEH, ALEF, SEEN], vowels: ["fatha", "kasra", "fatha", null, "fatha"], doubled: [] },
  { surah: 7, ayah: 144, word: 6, parameter: "fixed", readings: [{ name: "bi-risālatī", option: "fixed" }], poemLines: [698, 699],
    bases: [BEH, REH, SEEN, ALEF, LAM, TEH, YEH], vowels: ["kasra", "kasra", "fatha", null, "fatha", "kasra", null], doubled: [] },
  { surah: 8, ayah: 11, word: 1, parameter: "fixed", readings: [{ name: "yughshīkum", option: "fixed" }], poemLines: [715],
    bases: [YEH, GHAIN, SHEEN, YEH, KAF, MEEM], vowels: ["damma", null, "kasra", null, "damma", null], doubled: [] },
  { surah: 8, ayah: 18, word: 4, parameter: "fixed", readings: [{ name: "kayda", option: "fixed" }], poemLines: [717],
    bases: [KAF, YEH, DAL], vowels: ["fatha", null, "fatha"], doubled: [] },
  ...([[10, 33, 2], [10, 96, 4]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "kalimātu", option: "fixed" }] as const, poemLines: [661] as const,
    bases: [KAF, LAM, MEEM, DAGGER_ALIF, TEH] as const, vowels: ["fatha", "kasra", "fatha", null, "damma"] as const, doubled: [] as const,
  })),
  ...([[14, 21, 8, "damma"], [42, 30, 9, "fatha"]] as const).map(([surah, ayah, word, ending]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "al-riyāḥ", option: "fixed" }] as const, poemLines: [489, 490, 491, 492] as const,
    bases: [ALEF, LAM, REH, YEH, DAGGER_ALIF, HAH] as const, vowels: [null, null, "kasra", "fatha", null, ending] as const,
    doubled: [2] as const, wasl: [0] as const,
  })),
] as const;
