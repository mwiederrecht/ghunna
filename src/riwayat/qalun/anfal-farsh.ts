import { AIN, BEH, DAL, FEH, HAH, HEH, KAF, MEEM, NOON, REH, SEEN, SMALL_YEH, TEH, WAW, YEH } from "../../chars.js";

/** Al-Wāfī on Nāfiʿ's readings in al-Aʿrāf and al-Anfāl, 711–720. */
export const QALUN_ANFAL_FARSH = [
  { surah: 7, ayah: 193, word: 5, parameter: "fixed", readings: [{ name: "yatbaʿūkum", option: "fixed" }], poemLines: [711],
    bases: [YEH, TEH, BEH, AIN, WAW, KAF, MEEM], vowels: ["fatha", null, "fatha", "damma", null, "damma", null], doubled: [] },
  { surah: 7, ayah: 202, word: 1, parameter: "fixed", readings: [{ name: "yumiddūnahum", option: "fixed" }], poemLines: [712],
    bases: [YEH, MEEM, DAL, WAW, NOON, HEH, MEEM], vowels: ["damma", "kasra", "damma", null, "fatha", "damma", null], doubled: [2] },
  { surah: 8, ayah: 9, word: 10, parameter: "fixed", readings: [{ name: "murdafīn", option: "fixed" }], poemLines: [714],
    bases: [MEEM, REH, DAL, FEH, YEH, NOON], vowels: ["damma", null, "fatha", "kasra", null, "fatha"], doubled: [] },
  { surah: 8, ayah: 18, word: 3, parameter: "fixed", readings: [{ name: "muwahhinun", option: "fixed" }], poemLines: [717],
    bases: [MEEM, WAW, HEH, NOON], vowels: ["damma", "fatha", "kasra", null], tanwins: [null, null, null, "damm"], doubled: [2] },
  { surah: 8, ayah: 43, word: 7, parameter: "fixed", readings: [{ name: "ḥayiya", option: "fixed" }], poemLines: [719],
    bases: [HAH, SMALL_YEH, YEH], soundBases: [HAH, YEH, YEH], vowels: ["fatha", "kasra", "fatha"], doubled: [] },
  { surah: 8, ayah: 60, word: 1, parameter: "fixed", readings: [{ name: "taḥsibanna", option: "fixed" }], poemLines: [538, 720],
    bases: [TEH, HAH, SEEN, BEH, NOON], vowels: ["fatha", null, "kasra", "fatha", "fatha"], doubled: [4] },
] as const;
