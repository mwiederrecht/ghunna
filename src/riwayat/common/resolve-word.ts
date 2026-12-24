import type { ReadingItem } from "./phonology.js";
import type { ReadingExceptions } from "./reading-exceptions.js";
import type { ReadingInputItem, ReadingPosition } from "./reading-input.js";
import { resolveReading } from "./resolve-reading.js";
import { waslVerbVowel } from "./wasl-verb-vowel.js";

export interface WordBoundaries { readonly start: boolean; readonly stop: boolean }

/** No lexical imālah, softening or substitution; ordinary waṣl verbs. */
export const PLAIN_EXCEPTIONS: ReadingExceptions = { softenedHamza: () => false, inclinedVowel: () => false, waslVerbVowel };

/** Resolve one word on its own. Use this only for a word whose sounds a
 * position cannot express (e.g. a softened hamzah); a changed vowel belongs
 * in the word's positions, so both sides of a junction can see it. */
export function resolveWord(positions: readonly ReadingPosition[], { start, stop }: WordBoundaries,
  exceptions: ReadingExceptions = PLAIN_EXCEPTIONS): ReadingItem[] {
  const word = positions[0]!.word;
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word, utteranceStart: start },
    ...positions.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, exceptions).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
