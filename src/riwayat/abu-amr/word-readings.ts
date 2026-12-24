/** Word readings of Abu Amr beside Hafs, one row for each word the poem names.
 *
 * Every row carries its lines of al-Shatibiyyah, read with al-Wafi. A row
 * with one form says that Abu Amr and Hafs read the same. Forms are plain
 * vocalised spelling and are compared by `sounds`. Where a transmitter has
 * two ways, the preferred one stands first.
 *
 * Forms give the word as joined, before the rules that work on every word:
 * inclination, the open possessive ya, the changed hamzas and the mergers.
 * A dot above a consonant (۬) marks a vowel that is shortened. */
export type Transmitter = "duri" | "susi";

/** surah, verse and word in the text of al-Duri: its 6,217 verses (the first count of al-Madinah), and
 * words counted from 0. */
export type Place = readonly [surah: number, ayah: number, word: number];

export interface WordReading {
  /** Lines of al-Shatibiyyah. */
  readonly lines: readonly number[];
  readonly hafs: string;
  readonly duri: readonly [string, ...string[]];
  readonly susi: readonly [string, ...string[]];
  /** `word`: wherever the word occurs. `stem`: wherever the form is part of a
   * word. A row with places goes before a row for a word, and that goes
   * before a row for a stem. */
  readonly at: readonly Place[] | "word" | "stem";
  /** What the spelling cannot show. */
  readonly note?: string;
}

type Forms = string | readonly [string, ...string[]];
const list = (f: Forms): readonly [string, ...string[]] => typeof f === "string" ? [f] : f;
const places = (at: string): WordReading["at"] => at === "word" || at === "stem" ? at
  : at.split(" ").map(p => p.split(":").map(Number) as unknown as Place);
const lineNumbers = (lines: string) => lines.split(",").map(Number);

/** Both transmitters read `abuAmr` where Hafs reads `hafs`. */
export function reads(lines: string, hafs: string, abuAmr: Forms, at: string, note?: string): WordReading {
  return { lines: lineNumbers(lines), hafs, duri: list(abuAmr), susi: list(abuAmr), at: places(at), ...(note ? { note } : {}) };
}
/** Abu Amr and Hafs read the same. */
export function agrees(lines: string, word: string, at: string, note?: string): WordReading {
  return reads(lines, word, word, at, note);
}
/** The two transmitters differ. */
export function differ(lines: string, hafs: string, duri: Forms, susi: Forms, at: string, note?: string): WordReading {
  return { lines: lineNumbers(lines), hafs, duri: list(duri), susi: list(susi), at: places(at), ...(note ? { note } : {}) };
}
