import { ALEF, DAGGER_ALIF, FEH, HAMZA, HAMZAT_WASL, LAM, NOON, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** The Qālūn edition orders the written hamzah and article lām differently
 * in non-interrogative al-āna. The independently aligned lexical word gives
 * their spoken order; each sound still points to its own printed position. */
export function qalunPlainAlan(word: readonly ReadingPosition[], source: Word | undefined, start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = word[0] && [FEH, WAW].includes(word[0]!.base) && word[0]!.vowel === "fatha" ? 1 : 0;
  if (word.length !== offset + 5 || !source || source.letters.length !== offset + 5 ||
      (offset > 0 && source.letters[0]?.base !== word[0]?.base) ||
      ![ALEF, HAMZA, LAM, DAGGER_ALIF, NOON].every((base, i) => word[offset + i]?.base === base) ||
      ![HAMZAT_WASL, LAM, HAMZA, DAGGER_ALIF, NOON].every((base, i) => source.letters[offset + i]?.base === base) ||
      word[offset + 1]?.vowel !== "fatha" || word[offset + 4]?.vowel !== "fatha" || source.letters[offset + 2]?.vowel !== "fatha") return undefined;
  const positions = [...word.slice(0, offset), { ...word[offset]!, base: HAMZAT_WASL, vowel: null },
    word[offset + 2]!, word[offset + 1]!, word[offset + 3]!, word[offset + 4]!];
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: word[0]!.word, utteranceStart: start },
    ...positions.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: word[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
