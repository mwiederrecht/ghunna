import type { Annotation } from "../../annotation.js";
import { DAD, ZAH } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { consonantBase, emitRule, localEnd, nextConsonant } from "./reading-rules.js";

export function articulationRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.opening || (item.base !== DAD && item.base !== ZAH)) return;
    const next = nextConsonant(reading, index);
    if (!next || next.crossedSakt) return;
    const target = consonantBase(next.sound);
    if ((item.base === DAD && target === ZAH) || (item.base === ZAH && target === DAD))
      out.push(emitRule(reading, "bayan-dad-zha", item.origin, localEnd(item.origin, next), target));
  });
  return out;
}
