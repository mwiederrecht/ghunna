/** The caller supplies the underlying final vowel and its morphology, not an
 * outcome sign. `pronoun-ha-restricted` means hāʾ preceded by ḍamma, kasra,
 * sākin wāw, or sākin yāʾ (al-Wāfī 374–375). */
export type StopPerformanceCase = "ordinary" | "feminine-ta-stopped-as-ha" | "plural-mim" | "temporary-vowel" | "pronoun-ha-restricted";
export type StopPerformance = "sukun" | "ishmam" | "rawm";
export type StopPerformanceResult = {
  options: readonly StopPerformance[];
  lines: readonly number[];
  disagreement?: { sources: readonly string[]; detail: string };
};

/** Stop performance in al-Shāṭibiyyah 365–375. It does not decide a word's
 * lexical identity, tanwīn replacement, or its written stop consonant. */
export function stopPerformance(input: { vowel: "a" | "i" | "u" | "sukun"; case: StopPerformanceCase }): StopPerformanceResult {
  if (input.case === "feminine-ta-stopped-as-ha" || input.case === "plural-mim" || input.case === "temporary-vowel")
    return { options: ["sukun"], lines: [373] };
  const options: StopPerformance[] = ["sukun"];
  if (input.vowel === "u") options.push("ishmam", "rawm");
  else if (input.vowel === "i") options.push("rawm");
  if (input.case === "pronoun-ha-restricted" && input.vowel !== "a" && input.vowel !== "sukun") return {
    options, lines: [374, 375],
    disagreement: { sources: ["al-Shatibiyyah 374–375", "al-Wafi on 374–375"], detail: "One school excludes indications in these hāʾ contexts; another permits them. Sukun is shared." },
  };
  return { options, lines: [365, 366, 367, 368, 369, 370, 371] };
}

export interface StopMaddCombination {
  performance: StopPerformance;
  /** Counts for the actual madd sound before the final consonant. */
  length: 2 | 4 | 6;
}

/** A madd letter immediately before a consonant whose sukun arises only at
 * the stop. The caller supplies its already-resolved connected length: an
 * existing cause such as muttasil must not be shortened. Rawm leaves audible
 * movement and takes that connected length; ishmam follows sukun.
 * This does not classify the word or handle a final alif with no consonant. */
export function stopMaddBeforeFinal(input: { vowel: "a" | "i" | "u"; case: StopPerformanceCase; connectedLength: 2 | 4 | 6 }): {
  combinations: readonly StopMaddCombination[];
  lines: readonly number[];
  disagreement?: StopPerformanceResult["disagreement"];
} {
  const performance = stopPerformance({ vowel: input.vowel, case: input.case });
  const combinations: StopMaddCombination[] = [];
  for (const option of performance.options) {
    const lengths: readonly (2 | 4 | 6)[] = option === "rawm" ? [input.connectedLength] : ([6, 4, 2] as const).filter(length => length >= input.connectedLength);
    for (const length of lengths) combinations.push({ performance: option, length });
  }
  return { combinations, lines: [176, ...performance.lines], ...(performance.disagreement ? { disagreement: performance.disagreement } : {}) };
}
