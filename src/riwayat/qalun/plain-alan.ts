import { ALEF, DAGGER_ALIF, HAMZA, HAMZAT_WASL, LAM, NOON } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** The Qālūn edition orders the written hamzah and article lām differently
 * in non-interrogative al-āna. The independently aligned lexical word gives
 * their spoken order; each sound still points to its own printed position. */
export function qalunPlainAlan(word: readonly ReadingPosition[], source: Word | undefined, start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (word.length !== 5 || !source || source.letters.length !== 5 ||
      ![ALEF, HAMZA, LAM, DAGGER_ALIF, NOON].every((base, i) => word[i]?.base === base) ||
      ![HAMZAT_WASL, LAM, HAMZA, DAGGER_ALIF, NOON].every((base, i) => source.letters[i]?.base === base) ||
      word[1]?.vowel !== "fatha" || word[4]?.vowel !== "fatha" || source.letters[2]?.vowel !== "fatha") return undefined;
  const positions = [{ ...word[0]!, base: HAMZAT_WASL, vowel: null }, word[2]!, word[1]!, word[3]!, word[4]!];
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: word[0]!.word, utteranceStart: start },
    ...positions.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: word[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
