/** A recitation-session option, not an annotation on a Quranic word.
 * Shatibiyyah 1126–1133, al-Wafi there, and al-Nashr vol. 2 pp. 416–417.
 * Al-Wafi records al-Bazzi's takbir and Qunbul's takbir or omission;
 * al-Nashr says the performers agreed on taking it for al-Bazzi, while
 * reporting a disagreement over Qunbul. The availability of an application
 * switch does not assert that omission is a second reading from that route. */
export const TAKBIR = {
  poemLines: [1126, 1127, 1128, 1129, 1130, 1131, 1132, 1133],
  bazzi: { transmission: "takbir", formulas: ["allahu akbar", "la ilaha illa allah wa-allahu akbar", "la ilaha illa allah wa-allahu akbar wa-lillahi al-hamd"] },
  qunbul: { transmission: "takbir-or-omission", formulas: ["allahu akbar"] },
  // Wafi 1127–28 ties both ends to the same understanding of the occasion.
  sequences: [
    { first: "after-93", last: "after-114" },
    { first: "before-93", last: "before-114" },
  ],
  junctions: ["stop-before-takbir", "join-then-stop-on-takbir", "join-through-basmala"],
  joined: { sakinOrTanwin: "kasra", moving: "retain-vowel", pronounHa: "no-sila" },
  betweenFatihaAndBaqara: false,
  source: "al-Wafi on Shatibiyyah 1126–1133; al-Nashr 2:416–417",
} as const;
