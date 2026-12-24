/** The three columns share a surah, not verse boundaries. No approximate
 * matching. Consume the full lexical spans from each stream or fail. */
export interface Location { readonly ayah: number; readonly word: number }
export type Edition = "hafs" | "bazzi" | "qunbul";
export type Triple<T> = Readonly<Record<Edition, T>>;
export interface Column<T> extends Triple<readonly T[]> {
  readonly surah: number;
  readonly entry?: string;
}
// Key is the start of the span in the Hafs count, word index from zero.
// 733 includes an actual extra word with case government, not a space.
export const SPANS: Readonly<Record<string, Triple<number> & {entry: string; line: number}>> = {
  "7:98:0":   { hafs: 1, bazzi: 2, qunbul: 2, entry: "aw-amina-ahlulqura", line: 692 },
  "9:100:17": { hafs: 1, bazzi: 2, qunbul: 2, entry: "min-tahtiha-sabiqun", line: 733 },
  "36:22:0":  { hafs: 1, bazzi: 2, qunbul: 2, entry: "wa-ma liya la abudu", line: 419 },
  "37:17:0":  { hafs: 1, bazzi: 2, qunbul: 2, entry: "zinati-kawakibi-yasmaun", line: 996 },
  "40:26:12": { hafs: 2, bazzi: 1, qunbul: 1, entry: "wa-an-yazhar-ghafir", line: 1010 },
  "75:1:0":   { hafs: 2, bazzi: 1, qunbul: 2, entry: "la-adraakum-and-la-uqsim", line: 744 },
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
    columns.push({ surah, hafs: take("hafs"), bazzi: take("bazzi"), qunbul: take("qunbul"),
      ...(span && { entry: span.entry }) });
  }
  for (const key of ["bazzi", "qunbul"] as const) {
    if (cursor[key] !== words[key].length) throw new Error(`Unconsumed ${key} words in surah ${surah}`);
  }
  return columns;
}
