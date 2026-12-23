import type { Transmitter } from "./great-idgham.js";

/** Inclination of the vowel in a recited opening-letter name. The caller
 * identifies a letter name in its source surah, not a printed outcome sign. */
export function openingInclination(input: {
  surah: number;
  letter: "ra" | "ha" | "ya" | "ha-emphatic" | "ta-emphatic";
  transmitter: Transmitter;
}): { quality: "fath" | "taqlil" | "imala"; lines: readonly number[];
  disagreements: readonly { sources: readonly string[]; detail: string }[] } | null {
  const { surah, letter, transmitter } = input;
  if (letter === "ra" && [10, 11, 12, 13, 14, 15].includes(surah)) return { quality: "imala", lines: [738, 739, 740, 741], disagreements: [] };
  if (letter === "ha" && (surah === 19 || surah === 20)) return { quality: "imala", lines: [738, 739, 740, 741], disagreements: [] };
  if (letter === "ha-emphatic" && surah >= 40 && surah <= 46) return { quality: "taqlil", lines: [738, 739, 740, 741], disagreements: [] };
  if (letter === "ya" && surah === 19) return { quality: "fath", lines: [738, 739, 740, 741], disagreements: transmitter === "susi" ? [{
    sources: ["al-Shatibiyyah 738–741", "al-Wafi on 738–741"],
    detail: "The poem mentions an alternative inclination for Susi; al-Wafi rejects it for the route it adopts and retains fath.",
  }] : [] };
  if (letter === "ta-emphatic" && [20, 26, 27, 28].includes(surah)) return { quality: "fath", lines: [738, 739, 740, 741], disagreements: [] };
  if (letter === "ya" && surah === 36) return { quality: "fath", lines: [738, 739, 740, 741], disagreements: [] };
  return null;
}

/** The named adra family, including attached pronouns. Al-Wāfī 738–741
 * assigns major inclination to both transmitters wherever it occurs. */
export const ADRA_INCLINATION = { lines: [738, 739, 740, 741], duri: ["imala"], susi: ["imala"], hafs: ["fath"] } as const;
