import type { Annotation } from "../../annotation.js";
import type { Reading } from "./phonology.js";

/** A word that one transmitter reads in two ways, where no rule of tajwīd
 * has a name for the difference: the entry says which form is read and which
 * other one is transmitted. The option names are those of the parameter. */
export function wordChoiceRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.farshReadings ?? []).filter(({ readings }) => readings.length > 1).map(({ origin, end, selected, readings, poemLines }): Annotation => ({
    rule: "farsh", name: { arabic: "فرش الحروف", transliteration: "farsh al-ḥurūf", english: "reading of a single word" },
    range: [origin.range[0], end], trigger: { letters: chars.slice(origin.range[0], end).join(""), description: "a word with two transmitted readings" },
    derivation: `the selected reading is ${selected.name}; also transmitted: ${readings.filter((r) => r !== selected).map((r) => r.name).join(", ")}`,
    citation: { text: "shatibiyyah", lines: [...poemLines] }, waqfDependent: false, confidence: "certain",
    wajh: { selected: selected.option, options: readings.map((r) => r.option) } }));
}
