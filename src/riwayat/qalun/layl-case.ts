import { ALEF, LAM, YEH } from "../../chars.js";

/** Al-Wāfī 655–656: Nāfiʿ reads jāʿilu followed by genitive al-layli. */
export const QALUN_LAYL_CASE = [{ surah: 6, ayah: 97, word: 3, parameter: "fixed",
  readings: [{ name: "al-layli", option: "fixed" }], poemLines: [655, 656],
  bases: [ALEF, LAM, YEH, LAM], vowels: [null, "fatha", null, "kasra"], doubled: [1], wasl: [0] }] as const;
