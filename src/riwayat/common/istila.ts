import type { Annotation } from "../../annotation.js";
import { ISTILA_LETTERS } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import type { Reading } from "./phonology.js";

/** Elevation on resolved consonants; unresolved and omitted positions do not
 * justify an annotation. Assimilated letters must be resolved upstream. */
export function istilaa(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  const meta = RULE_META["tafkhim-istila"];
  const out: Annotation[] = [];
  const seen = new Set<string>();
  for (const item of reading.items) {
    if (item.kind !== "consonant" || !ISTILA_LETTERS.has(item.base)) continue;
    // A letter fully merged into the next is no longer heard; ṭāʾ into tāʾ
    // and the incomplete qāf into kāf keep their elevation.
    if (item.mergedInto && !reading.mergers?.some((merger) => merger.retainedQuality && merger.first.word === item.origin.word &&
        merger.first.letter === item.origin.letter)) continue;
    const [start, end] = item.origin.range;
    const key = `${start}:${end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const letters = chars.slice(start, end).join("");
    out.push({ rule: "tafkhim-istila", name: meta.name, range: [start, end],
      trigger: { letters, description: meta.name.english },
      derivation: meta.derivation.replace("{t}", letters).replace("{n}", "?"),
      citation: meta.citation, waqfDependent: meta.waqfDependent, confidence: "certain" });
  }
  return out;
}
