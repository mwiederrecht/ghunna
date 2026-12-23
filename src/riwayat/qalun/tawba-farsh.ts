import { AIN, ALEF, BEH, DAGGER_ALIF, DAD, FEH, GHAIN, HEH, NOON, REH, TAH, TEH, TEH_MARBUTA, THAL, WAW, YEH, YEH_HAMZA, ZAIN } from "../../chars.js";

/** Nāfiʿ's readings in al-Tawbah, al-Wāfī 726–737. */
export const QALUN_TAWBA_FARSH = [
  { surah: 9, ayah: 30, word: 2, parameter: "fixed", readings: [{ name: "ʿuzayru", option: "fixed" }], poemLines: [726],
    bases: [AIN, ZAIN, YEH, REH], vowels: ["damma", "fatha", null, "damma"], doubled: [] },
  { surah: 9, ayah: 30, word: 13, parameter: "fixed", readings: [{ name: "yuḍāhūn", option: "fixed" }], poemLines: [727],
    bases: [YEH, DAD, DAGGER_ALIF, HEH, WAW, NOON], vowels: ["damma", "fatha", null, "damma", null, "fatha"], doubled: [] },
  { surah: 9, ayah: 66, word: 7, parameter: "fixed", readings: [{ name: "yuʿfa", option: "fixed" }], poemLines: [730, 731],
    bases: [YEH, AIN, FEH], vowels: ["damma", null, "fatha"], doubled: [] },
  { surah: 9, ayah: 66, word: 11, parameter: "fixed", readings: [{ name: "tuʿadhdhab", option: "fixed" }], poemLines: [730, 731],
    bases: [TEH, AIN, THAL, BEH], vowels: ["damma", "fatha", "fatha", null], doubled: [2] },
  { surah: 9, ayah: 66, word: 12, parameter: "fixed", readings: [{ name: "ṭāʾifatun", option: "fixed" }], poemLines: [730, 731],
    bases: [TAH, ALEF, YEH_HAMZA, FEH, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 9, ayah: 118, word: 16, parameter: "fixed", readings: [{ name: "tazīghu", option: "fixed" }], poemLines: [737],
    bases: [TEH, ZAIN, YEH, GHAIN], vowels: ["fatha", "kasra", null, "damma"], doubled: [] },
] as const;
