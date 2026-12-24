import type { Word } from "../../tokenizer.js";

/** Structural subset of the alignment package's AlignmentWordGroup. The
 * target verse owns every offset. No spelling or vowel is transferred
 * unless the alignment explicitly pairs the corresponding letters. */
export interface WordSpan {
  readonly target: readonly { ayah: number; index: number; word: Word }[];
  readonly source: readonly { ayah: number; index: number; word: Word }[];
  readonly letterPairs?: readonly (readonly [number, number, number, number])[];
}

/** Group words may straddle an āyah. Never infer a correspondence in an
 * unpaired part of a reading-and-division difference. */
export function spanSources(ayah: number, words: readonly (Word | undefined)[] | undefined,
  groups: readonly WordSpan[] | undefined): readonly (Word | undefined)[] | undefined {
  if (!groups?.length) return words;
  const result = [...(words ?? [])];
  for (const group of groups) {
    group.target.forEach(({ ayah: row, index, word }, wi) => {
      if (row !== ayah) return;
      const pairs = group.letterPairs?.filter(([tw]) => tw === wi);
      if (!pairs || pairs.length !== word.letters.length || pairs.some(([, tl], i) => tl !== i)) return;
      const letters = pairs.map(([, , sw, sl]) => group.source[sw]?.word.letters[sl]);
      if (letters.some(l => !l)) throw new RangeError("Missing aligned letter in word span");
      result[index] = { ...word, letters: letters.map((l, i) => ({ ...l!, start: word.letters[i]!.start, end: word.letters[i]!.end })) };
    });
  }
  return result;
}
