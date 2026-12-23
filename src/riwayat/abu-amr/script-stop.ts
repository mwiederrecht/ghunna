/** Explicit lexical or morphological analysis, supplied independently of the
 * printed outcome signs. These are only the cited special stops. The generic
 * feminine case excludes the specifically cited open-tāʾ exceptions (379). */
export type ScriptStopCase =
  | "feminine-ta" | "poem-open-ta-exception" | "ya-abati" | "kaayyin"
  | "separated-ma-li" | "three-ayyuh-forms" | "waykaanna" | "ayyan-ma" | "interrogative-ma-with-preposition";
export type ScriptStopForm =
  | "ha" | "ta" | "ya-without-nun" | "ma" | "lam" | "ha-with-alif"
  | "complete-word" | "kaf" | "ayyan" | "without-sakt-ha";
export type ScriptStopResult =
  | { kind: "none"; lines: readonly number[] }
  | { kind: "stop"; readings: readonly ScriptStopForm[]; lines: readonly number[];
      restriction: "ordinary" | "testing-or-necessity";
      sourceDisagreement?: string; restart?: string };

/** Al-Shāṭibiyyah 376–385 and al-Wāfī there. The caller must supply the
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
    case "ayyan-ma": return {
      kind: "stop", readings: ["ma", "ayyan"], lines: [385], restriction: "testing-or-necessity",
      sourceDisagreement: "The poem assigns Abu Amr the stop on ma; al-Wafi reports al-Nashr permits both stops for all readers.",
      restart: "Restart at ayyan, not at ma or tad'u.",
    };
  }
}
