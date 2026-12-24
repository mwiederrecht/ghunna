import { AIN, HEH, MEEM, NOON } from "../../chars.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { isJalalahHeh } from "./article.js";
import { isHadihiHa } from "./demonstrative-ha.js";
import { isKnownRootHa } from "./root-ha.js";

/** Shāṭibiyyah 158–167. In the Qurʾānic vocabulary, identify the suffix
 * by its final position and case, excluding root hāʾs and demonstratives.
 * A printed link is optional and has no bearing on membership. */
export function isPronominalHa(origin: SoundOrigin, reading: Reading): boolean {
  const index = reading.items.findIndex(i => i.kind === "consonant" && i.base === HEH &&
    i.origin.word === origin.word && i.origin.letter === origin.letter);
  const ha = reading.items[index];
  if (ha?.kind !== "consonant" || ha.sourceBase && ha.sourceBase !== HEH ||
      ha.sourceTanwin || ha.sourceVowel !== "kasra" && ha.sourceVowel !== "damma") return false;
  // Min-hu and ʿan-hu have a still nūn. A moving nūn in this
  // three-letter shape cannot belong to the particle.
  if (origin.letter === 2) {
    const first = reading.items.find(i => i.kind === "consonant" && i.origin.word === origin.word);
    const prev = reading.items[index - 2];
    if (first?.kind === "consonant" && [MEEM,AIN].includes(first.base) &&
        prev?.kind === "consonant" && prev.base === NOON && prev.sourceVowel) return false;
  }
  for (let i = index + 1; i < reading.items.length; i++) {
    const item = reading.items[i]!;
    if (!("origin" in item) || item.origin.word !== origin.word) break;
    if (item.kind === "omitted" || item.kind === "vowel" &&
        (item.origin.letter === origin.letter || item.cause === "sila-ha")) continue;
    return false;
  }
  return !isJalalahHeh(reading, index) && !isHadihiHa(reading, index) && !isKnownRootHa(origin, reading);
}
