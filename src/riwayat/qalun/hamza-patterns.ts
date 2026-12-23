import type { Vowel } from "../../tokenizer.js";

export type HamzaTreatment = "realized" | "omitted" | "softened-to-ya" | "softened-to-waw" | "replaced-by-ya" | "replaced-by-waw";
export interface HamzaReading {
  readonly name: string;
  readonly first: HamzaTreatment;
  readonly second: HamzaTreatment;
  /** Available counts when a madd letter immediately precedes the first
   * hamzah, before applying recitation-wide choices and lexical exceptions. */
  readonly precedingMaddCounts?: readonly (2 | 4)[];
}
export interface HamzaPattern {
  readonly firstVowel: Vowel;
  readonly secondVowel: Vowel;
  readonly poemLines: readonly number[];
  /** Interpretation alternatives describe a scholarly disagreement, not
   * independent transmitted readings. Recitation alternatives are selectable
   * by the corresponding reading name. */
  readonly alternatives?: "interpretation" | "recitation";
  /** The preferred view appears first where al-Wāfī identifies one. */
  readonly readings: readonly [HamzaReading, ...HamzaReading[]];
}

/** General adjacent qaṭʿ-hamzah patterns in connection. Special lexemes,
 * including bi-s-sūʾi illā, need their own table and must be resolved first.
 * Al-Wāfī 202–205 records a disagreement about which fatḥ hamzah is omitted;
 * these alternatives preserve that analysis rather than deciding it. */
export const QALUN_CROSS_HAMZA_PATTERNS: readonly HamzaPattern[] = [
  { firstVowel: "fatha", secondVowel: "fatha", poemLines: [202, 204], alternatives: "interpretation", readings: [
    { name: "omit-first", first: "omitted", second: "realized", precedingMaddCounts: [2, 4] },
    { name: "omit-second", first: "realized", second: "omitted", precedingMaddCounts: [4] },
  ] },
  { firstVowel: "kasra", secondVowel: "kasra", poemLines: [204], readings: [
    { name: "soften-first", first: "softened-to-ya", second: "realized", precedingMaddCounts: [2, 4] },
  ] },
  { firstVowel: "damma", secondVowel: "damma", poemLines: [204], readings: [
    { name: "soften-first", first: "softened-to-waw", second: "realized", precedingMaddCounts: [2, 4] },
  ] },
  { firstVowel: "fatha", secondVowel: "kasra", poemLines: [209, 210], readings: [
    { name: "soften-second", first: "realized", second: "softened-to-ya" },
  ] },
  { firstVowel: "fatha", secondVowel: "damma", poemLines: [209, 210], readings: [
    { name: "soften-second", first: "realized", second: "softened-to-waw" },
  ] },
  { firstVowel: "damma", secondVowel: "fatha", poemLines: [210, 211], readings: [
    { name: "replace-second", first: "realized", second: "replaced-by-waw" },
  ] },
  { firstVowel: "kasra", secondVowel: "fatha", poemLines: [210, 211], readings: [
    { name: "replace-second", first: "realized", second: "replaced-by-ya" },
  ] },
  { firstVowel: "damma", secondVowel: "kasra", poemLines: [211, 212], alternatives: "recitation", readings: [
    { name: "soften-second", first: "realized", second: "softened-to-ya" },
    { name: "replace-second", first: "realized", second: "replaced-by-waw" },
  ] },
];

/** A stop separates the two hamzahs; an exceptional lexeme must not use the
 * general table. Undefined also represents an unsupported vowel pattern. */
export function qalunCrossHamzaPattern(first: Vowel, second: Vowel, context: {
  readonly stopped: boolean;
  readonly secondStartsFresh: boolean;
  readonly exceptional: boolean;
}): HamzaPattern | undefined {
  if (context.stopped || context.secondStartsFresh || context.exceptional) return undefined;
  return QALUN_CROSS_HAMZA_PATTERNS.find((p) => p.firstVowel === first && p.secondVowel === second);
}
