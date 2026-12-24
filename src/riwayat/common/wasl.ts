import type { Annotation } from "../../annotation.js";
import type { Reading } from "./phonology.js";
import { emitRule } from "./reading-rules.js";

export function waslRules(reading: Reading): Annotation[] {
  const out: Annotation[] = [];
  for (const item of reading.items) {
    if (item.kind !== "wasl") continue;
    const annotation = emitRule(reading, "hamzat-wasl", item.origin, item.origin.range[1]);
    if (item.state === "realized") {
      annotation.derivation = `starting at hamzat al-waṣl: pronounced with ${{ fatha: "fatḥah", damma: "ḍammah", kasra: "kasrah" }[item.vowel ?? "kasra"]}`;
      annotation.waqfDependent = true;
    }
    out.push(annotation);
  }
  return out;
}
