/** Ḥafṣ and the two Meccan prints side by side. They share the surah, not the
 * verse division. There is no approximate matching: every word of each stream
 * is consumed once, in order, or the function throws. */
export interface Location { readonly ayah: number; readonly word: number }
export type Edition = "hafs" | "bazzi" | "qunbul";
export type Triple<T> = Readonly<Record<Edition, T>>;
export interface Column<T> extends Triple<readonly T[]> {
  readonly surah: number;
}
/** The only places where the word counts differ. The key is the start of the
 * span in the Kūfan count, the numbers are words. The readings themselves
 * stand in the farsh table at the same site. */
export const SPANS: Readonly<Record<string, Triple<number>>> = {
  "7:98:0": { hafs: 1, bazzi: 2, qunbul: 2 }, // aw amina, 692
  "9:100:17": { hafs: 1, bazzi: 2, qunbul: 2 }, // min taḥtihā, 733
  "36:22:0": { hafs: 1, bazzi: 2, qunbul: 2 }, // wa-mā liya, 419
  "37:17:0": { hafs: 1, bazzi: 2, qunbul: 2 }, // a-wa ābāʾunā, 996
  "40:26:12": { hafs: 2, bazzi: 1, qunbul: 1 }, // wa-an, 1010
  "75:1:0": { hafs: 2, bazzi: 1, qunbul: 2 }, // la-uqsimu, 744
};

export function alignSurah<T extends Location>(surah: number, words: Triple<readonly T[]>): Column<T>[] {
  const cursor = { hafs: 0, bazzi: 0, qunbul: 0 };
  const columns: Column<T>[] = [];
  while (cursor.hafs < words.hafs.length) {
    const { ayah, word } = words.hafs[cursor.hafs]!;
    const span = SPANS[`${surah}:${ayah}:${word}`];
    function take(key: Edition) {
      const from = cursor[key];
      cursor[key] += span?.[key] ?? 1;
      if (cursor[key] > words[key].length) throw new Error(`Missing ${key} word at ${surah}:${ayah}:${word}`);
      return words[key].slice(from, cursor[key]);
    }
    columns.push({ surah, hafs: take("hafs"), bazzi: take("bazzi"), qunbul: take("qunbul") });
  }
  for (const key of ["bazzi", "qunbul"] as const) {
    if (cursor[key] !== words[key].length) throw new Error(`Unconsumed ${key} words in surah ${surah}`);
  }
  return columns;
}
