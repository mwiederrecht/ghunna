import { ALEF, BEH, DAGGER_ALIF, DAL, GHAIN, HAH, HEH, KAF, LAM, MEEM, NOON, REH, SAD, SEEN, TEH, TEH_MARBUTA, WAW, WAW_HAMZA, YEH, ZAH } from "../../chars.js";

/** Readings of Nāfiʿ in al-Nisāʾ and al-Māʾidah; al-Wāfī 600–621. */
export const QALUN_NISA_MAIDA_FARSH = [
  { surah: 4, ayah: 40, word: 8, parameter: "fixed", readings: [{ name: "ḥasanatun", option: "fixed" }], poemLines: [600],
    bases: [HAH, SEEN, NOON, TEH_MARBUTA], vowels: ["fatha", "fatha", "fatha", null], tanwins: [null, null, null, "damm"], doubled: [] },
  { surah: 4, ayah: 72, word: 8, parameter: "fixed", readings: [{ name: "yakun", option: "fixed" }], poemLines: [602],
    bases: [YEH, KAF, NOON], vowels: ["fatha", "damma", null], doubled: [] },
  { surah: 4, ayah: 76, word: 46, parameter: "fixed", readings: [{ name: "tuẓlamūn", option: "fixed" }], poemLines: [602],
    bases: [TEH, ZAH, LAM, MEEM, WAW, NOON], vowels: ["damma", null, "fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 4, ayah: 93, word: 14, parameter: "fixed", readings: [{ name: "al-salama", option: "fixed" }], poemLines: [605],
    bases: [ALEF, LAM, SEEN, LAM, MEEM], vowels: [null, null, "fatha", "fatha", "fatha"], doubled: [], wasl: [0] },
  { surah: 4, ayah: 127, word: 12, parameter: "fixed", readings: [{ name: "yaṣṣālaḥā", option: "fixed" }], poemLines: [608],
    bases: [YEH, SAD, DAGGER_ALIF, LAM, HAH, ALEF], vowels: ["fatha", "fatha", null, "fatha", "fatha", null], doubled: [1] },
  { surah: 4, ayah: 144, word: 3, parameter: "fixed", readings: [{ name: "al-daraki", option: "fixed" }], poemLines: [611, 612],
    bases: [ALEF, LAM, DAL, REH, KAF], vowels: [null, null, "fatha", "fatha", "kasra"], doubled: [], wasl: [0] },
  { surah: 4, ayah: 151, word: 11, parameter: "fixed", readings: [{ name: "nuʾtīhim", option: "fixed" }], poemLines: [611, 612],
    bases: [NOON, WAW_HAMZA, TEH, YEH, HEH, MEEM], vowels: ["damma", null, "kasra", null, "kasra", null], doubled: [] },
  { surah: 5, ayah: 52, word: 2, parameter: "fixed", readings: [{ name: "yabghūn", option: "fixed" }], poemLines: [620],
    bases: [YEH, BEH, GHAIN, WAW, NOON], vowels: ["fatha", null, "damma", null, "fatha"], doubled: [] },
] as const;
