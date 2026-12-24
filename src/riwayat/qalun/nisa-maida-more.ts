import { ALEF, DAGGER_ALIF, DAL, HAH, HAMZA, HEH, KHAH, LAM, NOON, REH, SEEN, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";

/** Nāfiʿ's cited al-Nisāʾ and al-Māʾidah forms, al-Wāfī 587–621. */
export const QALUN_NISA_MAIDA_MORE = [
  { surah: 4, ayah: 1, word: 20, parameter: "fixed", readings: [{ name: "tassāʾalūn", option: "fixed" }], poemLines: [587],
    bases: [TEH, SEEN, ALEF, HAMZA, LAM, WAW, NOON], vowels: ["fatha", "fatha", null, "fatha", "damma", null, "fatha"], doubled: [1] },
  { surah: 4, ayah: 11, word: 19, parameter: "fixed", readings: [{ name: "wāḥidatun", option: "fixed" }], poemLines: [588],
    bases: [WAW, DAGGER_ALIF, HAH, DAL, TEH_MARBUTA], vowels: ["fatha", null, "kasra", "fatha", null], tanwins: [null, null, null, null, "damm"], doubled: [] },
  { surah: 4, ayah: 14, word: 6, parameter: "fixed", readings: [{ name: "nudkhilhu", option: "fixed" }], poemLines: [592],
    bases: [NOON, DAL, KHAH, LAM, HEH], vowels: ["damma", null, "kasra", null, "damma"], doubled: [] },
  { surah: 5, ayah: 56, word: 4, parameter: "fixed", readings: [{ name: "yartadid", option: "fixed" }], poemLines: [621, 622],
    bases: [YEH, REH, TEH, DAL, DAL], vowels: ["fatha", null, "fatha", "kasra", null], doubled: [] },
] as const;
