import { ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, HEH, LAM, NOON, REH, SEEN, SMALL_WAW, THAL, YEH } from "../../chars.js";

/** Al-Wāfī 735 and 323, in Qālūn's own verse numbering. */
export const QALUN_TAWBA_CITED = [
  { surah: 9, ayah: 108, word: 0, parameter: "fixed", readings: [{ name: "alladhīna", option: "fixed" }], poemLines: [735],
    bases: [ALEF, LAM, THAL, YEH, NOON], vowels: [null, "fatha", "kasra", null, "fatha"], doubled: [1], wasl: [0] },
  ...[1, 11].map((word) => ({ surah: 9, ayah: 110, word, parameter: "fixed" as const,
    readings: [{ name: "ussisa", option: "fixed" }] as const, poemLines: [735] as const,
    bases: [ALEF_HAMZA_ABOVE, SEEN, SEEN] as const, vowels: ["damma", "kasra", "fatha"] as const, doubled: [1] as const })),
  ...[2, 12].map((word) => ({ surah: 9, ayah: 110, word, parameter: "fixed" as const,
    readings: [{ name: "bunyānuhu", option: "fixed" }] as const, poemLines: [735] as const,
    bases: [BEH, NOON, YEH, DAGGER_ALIF, NOON, HEH, SMALL_WAW] as const,
    vowels: ["damma", null, "fatha", null, "damma", "damma", null] as const, doubled: [] as const })),
  { surah: 9, ayah: 110, word: 16, parameter: "fixed", readings: [{ name: "hār", option: "fixed" }], poemLines: [323],
    bases: [HEH, ALEF, REH], vowels: ["fatha", null, null], tanwins: [null, null, "kasr"], doubled: [] },
] as const;
