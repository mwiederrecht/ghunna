import type { Annotation } from "../../annotation.js";
import { MEEM, NOON } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { emitRule } from "./reading-rules.js";

/** Standalone gemination, excluding targets already owned by nasal merger. */
export function ghunnah(reading: Reading, mergedTargets: ReadonlySet<string>): Annotation[] {
  const out: Annotation[] = [];
  for (const item of reading.items) {
    if (item.kind !== "consonant" || item.opening || !item.geminated || (item.base !== MEEM && item.base !== NOON)) continue;
    if (mergedTargets.has(`${item.origin.word}:${item.origin.letter}`)) continue;
    out.push(emitRule(reading, "ghunnah-mushaddadah", item.origin, item.origin.range[1]));
  }
  return out;
}
