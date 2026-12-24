import type { RiwayahParams } from "../../riwayah.js";

/** One word that Shuʿbah reads differently from Ḥafṣ. Both forms are written
 * in the spelling of the King Fahd Complex, without the signs that belong to
 * a junction. The preferred reading stands first. */
export interface WordReading {
  /** Lines of al-Shāṭibiyyah, read with al-Wāfī. */
  readonly lines: readonly number[];
  readonly hafs: string;
  readonly shubah: readonly [string, ...string[]];
  /** Sūrah, verse (Kūfan count) and word, counted from 0 in Shuʿbah's text. */
  readonly at: readonly string[];
  /** The names of the forms, where there are two, and the parameter that
   * selects one. A dot ۬ on a letter without a vowel is a gesture of the lips
   * (ishmām); with a vowel, that vowel is shortened (ikhtilās). */
  readonly ways?: readonly string[];
  readonly choice?: keyof RiwayahParams;
  readonly note?: string;
}

export function reads(lines: string, hafs: string, shubah: string | readonly [string, ...string[]], places: string,
  more: Pick<WordReading, "ways" | "choice" | "note"> = {}): WordReading {
  return { lines: lines.split(",").map(Number), hafs, shubah: typeof shubah === "string" ? [shubah] : shubah, at: places.split(" "), ...more };
}
