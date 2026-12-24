/** Explicit lexical or morphological analysis, supplied independently of the
 * printed outcome signs. These are only the cited special stops. The generic
 * feminine case excludes the specifically cited open-tāʾ exceptions (379). */
export type ScriptStopCase =
  | "feminine-ta" | "poem-open-ta-exception" | "ya-abati" | "kaayyin"
  | "separated-ma-li" | "three-ayyuh-forms" | "waykaanna" | "ayyan-ma" | "interrogative-ma-with-preposition" | "yaqdi-al-haqq" | "final-alif-elided-before-wasl" | "alla-yasjudu-naml";
export type ScriptStopForm =
  | "ha" | "ta" | "ya-without-nun" | "ma" | "lam" | "ha-with-alif"
  | "complete-word" | "kaf" | "ayyan" | "alla" | "yasjudu" | "without-sakt-ha" | "without-final-ya" | "restored-final-alif";
export type ScriptStopResult =
  | { kind: "none"; lines: readonly number[] }
  | { kind: "stop"; readings: readonly ScriptStopForm[]; lines: readonly number[];
      restriction: "ordinary" | "testing-or-necessity";
      sourceDisagreement?: string; restart?: string };

/** Al-Wāfī's named open-tāʾ forms on 379. Surah scopes are not yet
 * occurrence-level references, and the list does not replace a script reader. */
export const OPEN_TA_STOP_CASES = [
  { id: "al-lat", surahs: [53], lines: [379] },
  { id: "mardat", surahs: [], lines: [379] },
  { id: "dhata-bahja", surahs: [27], lines: [379] },
  { id: "walata-hina-manas", surahs: [38], lines: [379] },
  { id: "hayhata", surahs: [23], lines: [379], occurrences: 2 },
] as const;

/** Al-Shāṭibiyyah 335–336, 376–386, 641–643, 934–936 and al-Wāfī there. The caller must supply the
 * specified word or morphology and explicit stop; no script hint selects it. */
export function scriptStop(input: { case: ScriptStopCase; atStop: boolean }): ScriptStopResult {
  if (!input.atStop) return { kind: "none", lines: [376, 377] };
  switch (input.case) {
    case "feminine-ta": return { kind: "stop", readings: ["ha"], lines: [378], restriction: "ordinary" };
    case "poem-open-ta-exception": return { kind: "stop", readings: ["ta"], lines: [379], restriction: "ordinary" };
    case "ya-abati": return { kind: "stop", readings: ["ta"], lines: [380], restriction: "ordinary" };
    case "kaayyin": return { kind: "stop", readings: ["ya-without-nun"], lines: [380], restriction: "ordinary" };
    case "three-ayyuh-forms": return { kind: "stop", readings: ["ha-with-alif"], lines: [382, 383], restriction: "ordinary" };
    case "separated-ma-li": return {
      kind: "stop", readings: ["ma", "lam"], lines: [381], restriction: "testing-or-necessity",
      sourceDisagreement: "The poem gives Abu Amr the stop on ma; al-Wafi reports al-Nashr permits either ma or lam for all readers.",
      restart: "Restart from the complete ma-li phrase.",
    };
    case "waykaanna": return {
      kind: "stop", readings: ["complete-word", "kaf"], lines: [384], restriction: "testing-or-necessity",
      sourceDisagreement: "The poem gives Abu Amr the stop on kaf; al-Wafi judges the complete written word the correct stop.",
      restart: "After a stop on kaf, the poem permits restarting at anna; al-Wafi recommends restarting at the complete word.",
    };
    case "interrogative-ma-with-preposition": return { kind: "stop", readings: ["without-sakt-ha"], lines: [386], restriction: "ordinary" };
    case "yaqdi-al-haqq": return { kind: "stop", readings: ["without-final-ya"], lines: [641, 642, 643], restriction: "ordinary" };
    case "final-alif-elided-before-wasl": return { kind: "stop", readings: ["restored-final-alif"], lines: [335, 336], restriction: "ordinary" };
    case "alla-yasjudu-naml": return { kind: "stop", readings: ["alla", "yasjudu"], lines: [934, 935, 936], restriction: "testing-or-necessity" };
    case "ayyan-ma": return {
      kind: "stop", readings: ["ma", "ayyan"], lines: [385], restriction: "testing-or-necessity",
      sourceDisagreement: "The poem assigns Abu Amr the stop on ma; al-Wafi reports al-Nashr permits both stops for all readers.",
      restart: "Restart at ayyan, not at ma or tad'u.",
    };
  }
}
