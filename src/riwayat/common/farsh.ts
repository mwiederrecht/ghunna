/** A cited lexical choice. The first reading is the table's preferred reading. */
export interface FarshReading<Option extends string = string> {
  readonly name: string;
  readonly option: Option;
}

export type FarshEntry<Option extends string = string> = {
  readonly poemLines: readonly [number, ...number[]];
  readonly parameter: string;
  readonly readings: readonly [FarshReading<Option>, ...FarshReading<Option>[]];
} & ({ readonly surah: number; readonly ayah: number; readonly word: number; readonly everywhere?: never }
  | { readonly everywhere: string; readonly surah?: never; readonly ayah?: never; readonly word?: never });

export function selectFarshReading<Option extends string>(entry: FarshEntry<Option>, option?: Option): FarshReading<Option> {
  const selected = option === undefined ? entry.readings[0] : entry.readings.find((reading) => reading.option === option);
  if (!selected) throw new RangeError(`Unsupported ${entry.parameter} reading: ${option}`);
  return selected;
}
import type { Word } from "../../tokenizer.js";


/** A spelling/vocalization key, independent of outcome hints and sukūn shape.
 * Initial shaddah can merely print a merger from the previous word, so it
 * does not distinguish lexical entries. Internal shaddah is retained. */
export function farshWordKey(word: Word): string {
  return JSON.stringify(word.letters.map((letter, index) => [letter.base, letter.vowel, letter.tanwin, index === 0 ? false : letter.shadda]));
}

export interface FarshPosition { readonly surah: number; readonly ayah: number; readonly word: number; readonly key: string }

/** Locations use the selected recitation's own verse numbering and word index. */
export function indexFarsh<Option extends string>(entries: readonly FarshEntry<Option>[]): (position: FarshPosition) => FarshEntry<Option>[] {
  const sites = new Map<string, FarshEntry<Option>[]>(), words = new Map<string, FarshEntry<Option>[]>();
  for (const entry of entries) {
    const map = entry.everywhere !== undefined ? words : sites;
    const key = entry.everywhere ?? `${entry.surah}:${entry.ayah}:${entry.word}`;
    const values = map.get(key) ?? [];
    values.push(entry);
    map.set(key, values);
  }
  return (position) => [ ...(sites.get(`${position.surah}:${position.ayah}:${position.word}`) ?? []), ...(words.get(position.key) ?? []) ];
}
