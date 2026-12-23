import { AIN, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, BEH, DAL, FEH, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, WAW, YEH } from "../../chars.js";
import type { Reading, Sound, SoundOrigin } from "./phonology.js";

/** Common function-word suffixes, independent of the printed ṣilah sign.
 * This deliberately recognizes named lexical families, rather than assuming
 * that every final hāʾ is a pronoun. Additional families can be tabled. */
export function isFunctionWordPronominalHa(origin: SoundOrigin, reading: Reading): boolean {
  const sounds = reading.items.filter((item): item is Sound => "origin" in item && item.origin.word === origin.word);
  // An article or its assimilated lām belongs to the word itself. In
  // particular, the divine name must not be mistaken for the preposition
  // lahu after the article's first lām has been omitted.
  if (sounds.some((item) => item.kind === "wasl" || item.kind === "omitted" && item.reason === "sun-article-lam")) return false;
  const index = sounds.findIndex((item) => item.kind === "consonant" && item.base === HEH && item.origin.letter === origin.letter);
  if (index < 0) return false;
  const h = sounds[index];
  if (h?.kind !== "consonant" || (h.sourceVowel !== "damma" && h.sourceVowel !== "kasra") || h.sourceTanwin) return false;
  const consonants = sounds.slice(0, index).filter((item): item is Extract<Sound, { kind: "consonant" | "hamzah" }> =>
    item.kind === "consonant" || item.kind === "hamzah");
  const base = (sound: typeof consonants[number] | undefined) => sound?.kind === "consonant" ? sound.base : sound?.base ?? (sound?.kind === "hamzah" ? ALEF_HAMZA_ABOVE : undefined);
  if (consonants.length > 1 && consonants[0]?.kind === "consonant" && [WAW, FEH].includes(consonants[0].base) &&
      consonants[0].sourceVowel === "fatha") consonants.shift();
  const bases = consonants.map(base);
  const is = (...expected: number[]) => expected.length === bases.length && expected.every((letter, i) => letter === -1 ? HAMZA_FAMILY.has(bases[i] ?? -2) : bases[i] === letter);
  const first = consonants[0];
  if (is(LAM) && first?.kind === "consonant" && first.sourceVowel === "fatha") return true;
  if (is(BEH) && first?.kind === "consonant" && first.sourceVowel === "kasra") return true;
  if (is(FEH) && first?.kind === "consonant" && first.sourceVowel === "kasra" &&
      sounds.slice(0, index).some((item) => item.kind === "vowel" && item.length === "long" && item.vowel === "kasra")) return true;
  const vowelAt = (i: number) => consonants[i]?.kind === "consonant" ? consonants[i].sourceVowel : consonants[i]?.sourceVowel;
  if (is(MEEM, NOON) && vowelAt(0) === "kasra" && !vowelAt(1)) return true;
  if (is(AIN, NOON) && vowelAt(0) === "fatha" && !vowelAt(1)) return true;
  if ((is(AIN, LAM, YEH) && vowelAt(0) === "fatha" || is(-1, LAM, YEH) && vowelAt(0) === "kasra") &&
      vowelAt(1) === "fatha" && !vowelAt(2)) return true;
  if (is(AIN, NOON, DAL) && vowelAt(0) === "kasra" && !vowelAt(1) && vowelAt(2) === "fatha") return true;
  if (is(MEEM, AIN) && vowelAt(0) === "fatha" && vowelAt(1) === "fatha") return true;
  return (is(ALEF_HAMZA_ABOVE, NOON) || is(ALEF_HAMZA_BELOW, NOON) || is(-1, NOON)) &&
    consonants[1]?.kind === "consonant" && !!consonants[1].geminated;
}
