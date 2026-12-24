import { DAD, HAMZA_FAMILY, MEEM, QAF, SHEEN, TEH, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Al-Wāfī 495–498. A ḍammah on the third letter requires initial
 * ḍammah unless it arose before the plural wāw of the defective verb.
 * Count from waṣl itself, including after a prefixed conjunction. */
export function waslVerbVowel(word: readonly ReadingPosition[]): "damma" | "kasra" | undefined {
  if (word[2]?.vowel !== "damma") return undefined;
  const a = word[1]?.base, b = word[2]?.base;
  if (word[3]?.base === WAW &&
      (a === MEEM && (b === DAD || b === SHEEN) || (a === QAF && b === DAD) ||
       a === TEH && b === QAF || HAMZA_FAMILY.has(a ?? -1) && b === TEH)) return "kasra";
  return "damma";
}
