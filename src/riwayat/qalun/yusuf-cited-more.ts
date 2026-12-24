import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAH, HAMZA, LAM, NOON, REH, SEEN, SHEEN, TEH, YEH, ZAH, ZAIN } from "../../chars.js";

/** Nāfiʿ's readings: al-Wāfī 760, 773–776 and 779–780. */
export const QALUN_YUSUF_CITED_MORE = [
  { surah: 11, ayah: 46, word: 11, parameter: "fixed", readings: [{ name: "tasʾalanni", option: "fixed" }], poemLines: [760],
    bases: [TEH, SEEN, HAMZA, LAM, NOON], vowels: ["fatha", null, "fatha", "fatha", "kasra"], doubled: [4] },
  { surah: 12, ayah: 12, word: 3, parameter: "fixed", readings: [{ name: "yartaʿi", option: "fixed" }], poemLines: [775, 776],
    bases: [YEH, REH, TEH, AIN], vowels: ["fatha", null, "fatha", "kasra"], doubled: [] },
  { surah: 12, ayah: 13, word: 2, parameter: "fixed", readings: [{ name: "la-yaḥzununī", option: "fixed" }], poemLines: [393],
    bases: [LAM, YEH, HAH, ZAIN, NOON, NOON, YEH], vowels: ["fatha", "damma", null, "kasra", "damma", "kasra", "fatha"], doubled: [],
    yaIdafah: { letter: 6, nextBases: [ALEF_HAMZA_ABOVE], lines: [393, 399] } },
  { surah: 12, ayah: 19, word: 7, parameter: "fixed", readings: [{ name: "yā-bushrāya", option: "fixed" }], poemLines: [775, 776],
    bases: [YEH, DAGGER_ALIF, BEH, SHEEN, REH, DAGGER_ALIF, YEH], vowels: ["fatha", null, "damma", null, "fatha", null, "fatha"], doubled: [] },
  ...([7, 13] as const).map((word) => ({ surah: 12, ayah: 36, word, parameter: "fixed" as const,
    readings: [{ name: "arānī", option: "fixed" }] as const, poemLines: [390, 391] as const,
    bases: [ALEF_HAMZA_ABOVE, REH, YEH, DAGGER_ALIF, NOON, YEH] as const,
    soundBases: [ALEF_HAMZA_ABOVE, REH, ALEF_MAKSURA, DAGGER_ALIF, NOON, YEH] as const,
    vowels: ["fatha", "fatha", null, null, "kasra", "fatha"] as const, doubled: [] as const,
    yaIdafah: { letter: 5, nextBases: [ALEF_HAMZA_ABOVE], lines: [390, 391] } })),
  { surah: 12, ayah: 38, word: 2, parameter: "fixed", readings: [{ name: "ābāʾī", option: "fixed" }], poemLines: [400],
    bases: [HAMZA, ALEF, BEH, ALEF, HAMZA, YEH], vowels: ["fatha", null, "fatha", null, "kasra", "fatha"], doubled: [],
    yaIdafah: { letter: 5, nextBases: [ALEF_HAMZA_BELOW], lines: [400] } },
  { surah: 12, ayah: 47, word: 4, parameter: "fixed", readings: [{ name: "daʾban", option: "fixed" }], poemLines: [779],
    bases: [DAL, ALEF_HAMZA_ABOVE, BEH, ALEF], vowels: ["fatha", null, null, null], tanwins: [null, null, "fath", null], doubled: [] },
  { surah: 12, ayah: 64, word: 13, parameter: "fixed", readings: [{ name: "ḥifẓan", option: "fixed" }], poemLines: [780],
    bases: [HAH, FEH, ZAH, ALEF], vowels: ["kasra", null, null, null], tanwins: [null, null, "fath", null], doubled: [] },
] as const;
