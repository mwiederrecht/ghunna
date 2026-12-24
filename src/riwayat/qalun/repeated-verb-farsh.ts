import { ALEF_MAKSURA, DAGGER_ALIF, HAH, HEH, KAF, MEEM, NOON, REH, SHEEN, TEH, WAW, YEH } from "../../chars.js";

/** Repeated cited forms. Each address is counted in Qālūn's own text. */
export const QALUN_REPEATED_VERBS = [
  ...([[12, 109, 6], [16, 43, 6], [21, 7, 5], [21, 25, 7]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "yūḥā", option: "fixed" }] as const, poemLines: [783] as const,
    bases: [YEH, WAW, HAH, ALEF_MAKSURA, DAGGER_ALIF] as const, vowels: ["damma", null, "fatha", null, null] as const, doubled: [] as const,
  })),
  ...([[10, 45, 1, 667], [25, 17, 1, 920], [34, 40, 1, 667]] as const).map(([surah, ayah, word, line]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "naḥshuruhum", option: "fixed" }] as const, poemLines: [line] as const,
    bases: [NOON, HAH, SHEEN, REH, HEH, MEEM] as const, vowels: ["fatha", null, "damma", "damma", "damma", null] as const, doubled: [] as const,
  })),
  ...([[8, 66, 14], [8, 67, 9]] as const).map(([surah, ayah, word]) => ({
    surah, ayah, word, parameter: "fixed" as const, readings: [{ name: "takun", option: "fixed" }] as const, poemLines: [722, 723] as const,
    bases: [TEH, KAF, NOON] as const, vowels: ["fatha", "damma", null] as const, doubled: [] as const,
  })),
] as const;
