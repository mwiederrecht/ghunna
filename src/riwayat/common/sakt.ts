import type { Annotation } from "../../annotation.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { emitRule } from "./reading-rules.js";

/** Sakt is a cited boundary, not a printed mark or a full stop. */
export function saktRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  let last: SoundOrigin | undefined;
  for (const item of reading.items) {
    if (item.kind === "word-boundary") {
      if (!item.stop && last && last.word === item.afterWord && reading.saktAfterWord?.has(item.afterWord))
        out.push(emitRule(reading, "sakt", last, last.range[1]));
      last = undefined;
    } else if ("origin" in item && item.kind !== "omitted" && item.kind !== "unresolved") {
      last = item.origin;
    }
  }
  return out;
}
