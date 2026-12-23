import type { Annotation } from "../../annotation.js";
import { QALQALAH_LETTERS } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { emitRule, nextConsonant } from "./reading-rules.js";

export function qalqalah(reading: Reading, consumed: ReadonlySet<string>): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.opening || !QALQALAH_LETTERS.has(item.base)) return;
    if (item.stopTail && item.stopMethod !== "rawm") out.push(emitRule(reading, "qalqalah-kubra", item.origin, item.origin.range[1]));
    else if (item.sakin && !item.geminated && !consumed.has(`${item.origin.word}:${item.origin.letter}`) && nextConsonant(reading, index))
      out.push(emitRule(reading, "qalqalah-sughra", item.origin, item.origin.range[1]));
  });
  return out;
}
