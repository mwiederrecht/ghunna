import type { Annotation } from "../../annotation.js";
import type { Reading } from "./phonology.js";

/** Render already-resolved lexical choices; source tables decide membership. */
export function lexicalRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.lexicalChoices ?? []).map((choice): Annotation => ({ rule: choice.rule, name: choice.name,
    range: [choice.origin.range[0], choice.origin.range[1]],
    trigger: { letters: chars.slice(...choice.origin.range).join(""), description: choice.name.english },
    derivation: choice.description, citation: { text: "shatibiyyah", lines: [...choice.poemLines] },
    waqfDependent: true, confidence: choice.flagged ? "flagged" : "certain", wajh: { selected: choice.selected, options: [...choice.options] } }));
}
