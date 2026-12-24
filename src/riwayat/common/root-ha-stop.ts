import { HEH } from "../../chars.js";
import type { Reading } from "./phonology.js";
import { isKnownRootHa } from "./root-ha.js";

/** A final hāʾ of the root (wujūhu, fawākihu, tukrihu) is a letter like any
 * other at a stop: 370 gives it rawm and ishmām by its vowel. The dispute of
 * 374 and 375 is about the pronoun. A recitation asks for this transform after
 * the links of hāʾ. */
export function rootHaStops(reading: Reading): Reading {
  return { ...reading, items: reading.items.map((item) => {
    if (item.kind !== "consonant" || item.base !== HEH || item.sourceBase !== HEH || !item.stopTail) return item;
    if (!isKnownRootHa(item.origin, reading) && !isCompelled(reading, item.origin.word)) return item;
    const { haKinayahStop: _, haKinayahStopDispute: __, haKinayahStopApproach: ___, ...plain } = item;
    return { ...plain, rootHa: true };
  }) };
}

/** Tukrihu, whose hāʾ would be the pronoun by its shape alone. */
function isCompelled(reading: Reading, word: number): boolean {
  return reading.items.flatMap((item) => item.kind === "consonant" && item.origin.word === word ? [String.fromCodePoint(item.base)] : []).join("") === "تكره";
}
