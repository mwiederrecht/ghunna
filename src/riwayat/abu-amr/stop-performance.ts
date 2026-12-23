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
