import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HEH, JEEM, MEEM, REH, YEH } from "../../chars.js";

/** Al-Wāfī 756–758: Nāfiʿ has mujrahā, without the Ḥafṣ-only imālah. */
export const QALUN_MAJRAHA = [{ surah: 11, ayah: 41, word: 5, parameter: "fixed",
  readings: [{ name: "mujrahā", option: "fixed" }], poemLines: [756, 757, 758],
  bases: [MEEM, JEEM, REH, YEH, DAGGER_ALIF, HEH, ALEF],
  soundBases: [MEEM, JEEM, REH, ALEF_MAKSURA, DAGGER_ALIF, HEH, ALEF],
  vowels: ["damma", null, "fatha", null, null, "fatha", null], doubled: [] }] as const;
