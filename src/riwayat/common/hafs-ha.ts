import { DAD, FEH, HEH, MEEM, NOON, REH, YEH } from "../../chars.js";
import type { HaKinayahPolicy } from "./ha-kinayah.js";
import type { Reading, SoundOrigin } from "./phonology.js";
import { isPronominalHa } from "./pronominal-ha.js";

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

/** 164–165. ʿĀṣim agrees with Nāfiʿ in shortening yarḍahu. */
function yardahu(origin: SoundOrigin, reading: Reading): boolean {
  if (origin.letter !== 3) return false;
  const consonants = reading.items.flatMap(i => i.kind === "consonant" && i.origin.word === origin.word ? [i] : []);
  return consonants.length === 4 && [YEH,REH,DAD,HEH].every((b,i) => consonants[i]?.base === b) &&
    consonants[1]?.sakin === true && consonants[2]?.sourceVowel === "fatha" && consonants[3]?.sourceVowel === "damma";
}

export const HAFS_HA_POLICY: HaKinayahPolicy = {
  isKinayah: (origin, reading) => isPronominalHa(origin, reading),
  treatment: (origin, reading) => fihiMuhanan(origin, reading) ? "sila" : yardahu(origin, reading) ? "qasr" : "regular",
  poemLines: (origin, reading) => fihiMuhanan(origin, reading) ? [158, 159] : yardahu(origin, reading) ? [164, 165] : undefined,
};
