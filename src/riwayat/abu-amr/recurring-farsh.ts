/** Recurring lexical rules from al-Shāṭibiyyah with al-Wāfī. Inputs are
 * resolved lexical and morphological facts, not printed outcome marks. */

/** Line 521: both transmitters omit the written final alif of the pronoun
 * anā in continuation, irrespective of the following sound, and restore it
 * at a stop. */
export function anaPronoun(connected: boolean): { duri: readonly string[]; susi: readonly string[]; hafs: readonly string[]; lines: readonly number[] } {
  const reading = connected ? "short-final-a" : "long-final-alif";
  return { duri: [reading], susi: [reading], hafs: [reading], lines: [521] };
}

/** Line 524: the suffix class belongs to the lexical analysis of ukul, not
 * to a guess from its consonant skeleton. */
export function ukulReading(feminineSuffix: boolean): { duri: readonly string[]; susi: readonly string[]; hafs: readonly string[]; lines: readonly number[] } {
  const reading = feminineSuffix ? "kaf-sukun" : "kaf-damma";
  return { duri: [reading], susi: [reading], hafs: ["kaf-damma"], lines: [524] };
}

/** Al-Wāfī on line 616: the morphological suffix determines whether
 * the second radical is silent. This applies to rusul, not its homographs. */
export function rusulReading(suffix: "plural-pronoun" | "singular-pronoun" | "none"): {
  duri: readonly string[]; susi: readonly string[]; hafs: readonly string[]; lines: readonly number[];
} {
  const reading = suffix === "plural-pronoun" ? "sin-sukun" : "sin-damma";
  return { duri: [reading], susi: [reading], hafs: ["sin-damma"], lines: [616] };
}
