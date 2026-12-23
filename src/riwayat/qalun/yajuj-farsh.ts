import { ALEF, JEEM, MEEM, WAW, YEH } from "../../chars.js";

/** Al-Wāfī 852: Nāfiʿ replaces the hamzah by alif in both names. */
export const QALUN_YAJUJ_FARSH = [
  { surah: 18, ayah: 90, word: 4, parameter: "fixed", readings: [{ name: "yājūja", option: "fixed" }], poemLines: [852],
    bases: [YEH, ALEF, JEEM, WAW, JEEM], vowels: ["fatha", null, "damma", null, "fatha"], doubled: [] },
  { surah: 18, ayah: 90, word: 5, parameter: "fixed", readings: [{ name: "wa-mājūja", option: "fixed" }], poemLines: [852],
    bases: [WAW, MEEM, ALEF, JEEM, WAW, JEEM], vowels: ["fatha", "fatha", null, "damma", null, "fatha"], doubled: [] },
  { surah: 21, ayah: 95, word: 3, parameter: "fixed", readings: [{ name: "yājūju", option: "fixed" }], poemLines: [852],
    bases: [YEH, ALEF, JEEM, WAW, JEEM], vowels: ["fatha", null, "damma", null, "damma"], doubled: [] },
  { surah: 21, ayah: 95, word: 4, parameter: "fixed", readings: [{ name: "wa-mājūju", option: "fixed" }], poemLines: [852],
    bases: [WAW, MEEM, ALEF, JEEM, WAW, JEEM], vowels: ["fatha", "fatha", null, "damma", null, "damma"], doubled: [] },
] as const;
