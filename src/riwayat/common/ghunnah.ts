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
    // The preceding verse owns its nasal merger; do not label its target as
    // an independent doubled consonant in the current verse.
    if (reading.preceding?.mergers?.some((merger) => merger.second.source === "following" &&
        merger.second.word === item.origin.word && merger.second.letter === item.origin.letter &&
        (merger.rule === "idgham-bighunnah" || merger.rule === "idgham-shafawi"))) continue;
    out.push(emitRule(reading, "ghunnah-mushaddadah", item.origin, item.origin.range[1]));
  }
  return out;
}
