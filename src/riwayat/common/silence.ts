import type { Annotation } from "../../annotation.js";
import { SAD, SEEN, WAW } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { emitRule } from "./reading-rules.js";

export function silenceRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  for (const item of reading.items) {
    if (item.kind === "consonant" && item.sourceBase === SAD && item.base === SEEN) {
      const annotation = emitRule(reading, "silent", item.origin, item.origin.range[1]);
      annotation.derivation = "this written ṣād is pronounced as sīn in this Ḥafṣ lexical reading";
      annotation.citation = { text: "shatibiyyah", lines: [514, 515] };
      out.push(annotation);
      continue;
    }
    if (item.kind !== "omitted") continue;
    if (item.reason === "silent-always" || item.reason === "silent-in-connection" || (item.reason === "madd-seat" && item.base === WAW))
      out.push(emitRule(reading, "silent", item.origin, item.origin.range[1]));
  }
  return out;
}
