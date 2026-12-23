/** A recitation-session option, not an annotation on a Quranic word.
 * Shatibiyyah 1126–1133, al-Wafi there, and al-Nashr vol. 2 pp. 416–417.
 * Al-Wafi records al-Bazzi's takbir and Qunbul's takbir or omission;
 * al-Nashr says the performers agreed on taking it for al-Bazzi, while
 * reporting a disagreement over Qunbul. The availability of an application
 * switch does not assert that omission is a second reading from that route. */
export const TAKBIR = {
  lines: [1126, 1127, 1128, 1129, 1130, 1131, 1132, 1133],
  bazzi: { transmission: "takbir", formulas: ["allahu akbar", "la ilaha illa allah wa-allahu akbar"] },
  qunbul: { transmission: "takbir-or-omission", formulas: ["allahu akbar"] },
  preferredBeginning: "after-surah-93",
  otherBeginning: "before-surah-93",
  end: "surah-114",
  source: "al-Wafi on Shatibiyyah 1126–1133; al-Nashr 2:416–417",
} as const;
