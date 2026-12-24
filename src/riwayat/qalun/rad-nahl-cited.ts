import { AIN, ALEF, BEH, DAGGER_ALIF, DAL, FEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TEH, TEH_MARBUTA, WAW, YEH, YEH_HAMZA, ZAH, ZAIN } from "../../chars.js";

/** Nāfiʿ's forms in al-Raʿd, al-Ḥijr and al-Naḥl, al-Wāfī 687–689 and 795–814. */
export const QALUN_RAD_NAHL_CITED = [
  { surah: 13, ayah: 19, word: 12, parameter: "fixed", readings: [{ name: "tūqidūna", option: "fixed" }], poemLines: [795],
    bases: [TEH, WAW, QAF, DAL, WAW, NOON], vowels: ["damma", null, "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 13, ayah: 34, word: 29, parameter: "fixed", readings: [{ name: "wa-ṣaddū", option: "fixed" }], poemLines: [795],
    bases: [WAW, SAD, DAL, WAW, ALEF], vowels: ["fatha", "fatha", "damma", null, null], doubled: [2] },
  { surah: 13, ayah: 43, word: 14, parameter: "fixed", readings: [{ name: "al-kāfiru", option: "fixed" }], poemLines: [796],
    bases: [ALEF, LAM, KAF, DAGGER_ALIF, FEH, REH], vowels: [null, null, "fatha", null, "kasra", "damma"], doubled: [], wasl: [0] },
  { surah: 15, ayah: 8, word: 1, parameter: "fixed", readings: [{ name: "tanazzalu", option: "fixed" }], poemLines: [802, 803],
    bases: [TEH, NOON, ZAIN, LAM], vowels: ["fatha", "fatha", "fatha", "damma"], doubled: [2] },
  { surah: 15, ayah: 8, word: 2, parameter: "fixed", readings: [{ name: "al-malāʾikatu", option: "fixed" }], poemLines: [802, 803],
    bases: [ALEF, LAM, MEEM, LAM, DAGGER_ALIF, YEH_HAMZA, KAF, TEH_MARBUTA],
    vowels: [null, null, "fatha", "fatha", null, "kasra", "fatha", "damma"], doubled: [], wasl: [0] },
  { surah: 15, ayah: 54, word: 7, parameter: "fixed", readings: [{ name: "tubashshirūni", option: "fixed" }], poemLines: [804],
    bases: [TEH, BEH, SHEEN, REH, WAW, NOON], vowels: ["damma", "fatha", "kasra", "damma", null, "kasra"], doubled: [2] },
  { surah: 16, ayah: 12, word: 7, parameter: "fixed", readings: [{ name: "musakhkharātin", option: "fixed" }], poemLines: [687, 688, 689],
    bases: [MEEM, SEEN, KHAH, REH, DAGGER_ALIF, TEH], vowels: ["damma", "fatha", "fatha", "fatha", null, null],
    tanwins: [null, null, null, null, null, "kasr"], doubled: [2] },
  { surah: 16, ayah: 80, word: 14, parameter: "fixed", readings: [{ name: "ẓaʿanikum", option: "fixed" }], poemLines: [813, 814],
    bases: [ZAH, AIN, NOON, KAF, MEEM], vowels: ["fatha", "fatha", "kasra", "damma", null], doubled: [] },
  { surah: 16, ayah: 96, word: 7, parameter: "fixed", readings: [{ name: "wa-layajziyanna", option: "fixed" }], poemLines: [813, 814],
    bases: [WAW, LAM, YEH, JEEM, ZAIN, YEH, NOON], vowels: ["fatha", "fatha", "fatha", null, "kasra", "fatha", "fatha"], doubled: [6] },
] as const;
