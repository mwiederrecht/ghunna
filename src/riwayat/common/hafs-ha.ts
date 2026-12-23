import { FEH, HEH, MEEM, NOON } from "../../chars.js";
import type { HaKinayahPolicy } from "./ha-kinayah.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { isFunctionWordPronominalHa } from "./pronominal-ha.js";
import { isPossessiveHa } from "./possessive-ha.js";

/** Al-Wāfī on 158–159: Ḥafṣ alone among the non-Ibn-Kathīr readers links
 * the hāʾ in fīhi muhānan even though the preceding vowel is long. */
function fihiMuhanan(origin: SoundOrigin, reading: Reading): boolean {
  const word = reading.items.filter((item) => "origin" in item && item.origin.word === origin.word);
  const first = word.find((item) => item.kind === "consonant");
  if (first?.kind !== "consonant" || first.base !== FEH || first.sourceVowel !== "kasra" ||
      !word.some((item) => item.kind === "vowel" && item.length === "long" && item.vowel === "kasra" && item.origin.letter < origin.letter)) return false;
  const next = reading.items.filter((item) => "origin" in item && item.origin.word === origin.word + 1 && item.kind === "consonant");
  return next.length === 3 && next[0]?.kind === "consonant" && next[0].base === MEEM && next[0].sourceVowel === "damma" &&
    next[1]?.kind === "consonant" && next[1].base === HEH && next[1].sourceVowel === "fatha" &&
    next[2]?.kind === "consonant" && next[2].base === NOON && next[2].sourceTanwin === "fath";
}

export const HAFS_HA_POLICY: HaKinayahPolicy = {
  isKinayah: (origin, reading) => isFunctionWordPronominalHa(origin, reading) || isPossessiveHa(origin, reading),
  treatment: (origin, reading) => fihiMuhanan(origin, reading) ? "sila" : "regular",
  poemLines: (origin, reading) => fihiMuhanan(origin, reading) ? [158, 159] : undefined,
};
