import { AIN, ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, FEH, HAH, JEEM, LAM, NOON, QAF, REH, SAD, SEEN, TAH, TEH, YEH } from "../../chars.js";

/** Readings cited by al-Wāfī 736, 742 and 753–754. */
export const QALUN_YUNUS_CITED = [
  { surah: 10, ayah: 2, word: 24, parameter: "fixed", readings: [{ name: "la-siḥrun", option: "fixed" }], poemLines: [742],
    bases: [LAM, SEEN, HAH, REH], vowels: ["fatha", "kasra", null, null], tanwins: [null, null, null, "damm"], doubled: [] },
  { surah: 10, ayah: 5, word: 19, parameter: "fixed", readings: [{ name: "nufaṣṣilu", option: "fixed" }], poemLines: [742],
    bases: [NOON, FEH, SAD, LAM], vowels: ["damma", "fatha", "kasra", "damma"], doubled: [2] },
  { surah: 10, ayah: 5, word: 20, parameter: "fixed", readings: [{ name: "al-āyāti", option: "fixed" }], poemLines: [742],
    bases: [ALEF, LAM, ALEF_HAMZA_ABOVE, YEH, DAGGER_ALIF, TEH], vowels: [null, null, "fatha", "fatha", null, "kasra"],
    doubled: [], wasl: [0], expandHamzaAlif: [2] },
  // Al-Dānī, Jāmiʿ al-Bayān §§2469 and 2483: the unwritten yāʾ is not
  // sounded at the stop; the moving jīm joins directly before the article.
  { surah: 10, ayah: 103, word: 8, parameter: "fixed", readings: [{ name: "nunajji", option: "fixed" }], poemLines: [753, 754],
    bases: [NOON, NOON, JEEM], vowels: ["damma", "fatha", "kasra"], doubled: [2] },
  { surah: 9, ayah: 111, word: 10, parameter: "fixed", readings: [{ name: "tuqaṭṭaʿa", option: "fixed" }], poemLines: [736],
    bases: [TEH, QAF, TAH, AIN], vowels: ["damma", "fatha", "fatha", "fatha"], doubled: [2] },
] as const;
