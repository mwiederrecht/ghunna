import { HEH, TEH_MARBUTA } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { isJalalahHeh } from "./article.js";
import { haStopAvailable } from "./stops.js";

/** Apply a chosen stop performance only where the ordinary-vowel treatment is
 * established. Hāʾ and feminine endings need separate recitation data. */
export function stopPerformance(reading: Reading, params: RiwayahParams): Reading {
  if (!params.stopVowel || params.stopVowel === "sukun") return reading;
  const items: ReadingItem[] = [];
  for (let index = 0; index < reading.items.length; index++) {
    const item = reading.items[index]!;
    if ((item.kind !== "consonant" && item.kind !== "hamzah") || !item.stopTail ||
        (item.kind === "consonant" && ((item.sourceBase === HEH && item.haKinayahStop !== "allow" &&
          (item.haKinayahStop === "restricted" || (!isJalalahHeh(reading, index) && !haStopAvailable(reading, index)))) ||
          item.sourceBase === TEH_MARBUTA || item.feminineOpenTaStop === "ha" || item.mimJam === "stop"))) {
      items.push(item); continue;
    }
    const vowel: Vowel | undefined = item.sourceVowel ??
      (item.sourceTanwin === "damm" ? "damma" : item.sourceTanwin === "kasr" ? "kasra" : undefined);
    if (params.stopVowel === "rawm" && (vowel === "damma" || vowel === "kasra")) {
      items.push(item.kind === "consonant" ? { ...item, sakin: false, stopMethod: "rawm" } : { ...item, vowel, stopMethod: "rawm" });
      items.push({ kind: "vowel", origin: item.origin, vowel, length: "short", intensity: "rawm" });
    } else if (params.stopVowel === "ishmam" && vowel === "damma") {
      items.push({ ...item, stopMethod: "ishmam" });
    } else items.push(item);
  }
  return { ...reading, items };
}
