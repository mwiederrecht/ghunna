import { SPANS } from "./alignment.js";
import type { Transmitter } from "./lexical.js";

/** Where the Meccan verse division of both prints leaves the Kūfan one. The
 * first list gives the Kūfan verse ends that are not counted, as verse/words
 * in that verse, the second the extra ends inside a verse, as verse:word of
 * the word after the end. A test compares both with the prints. */
const DIVISION: Readonly<Record<number, readonly [string, string]>> = {
  2: ["1/1 197/29 219/26", "219:17 255:7"],
  3: ["1/1 48/5", "4:6 92:7"],
  4: ["44/14", ""],
  5: ["", "1:5 15:16"],
  6: ["66/9", "1:9 73:10 161:7"],
  7: ["1/1 29/16", "38:34 137:18"],
  8: ["", "42:21"],
  9: ["", "70:10"],
  11: ["54/16 82/12 118/10 121/9", "82:11 86:7"],
  13: ["23/15", "5:11 16:28"],
  14: ["19/14", "1:10 5:11 9:10"],
  17: ["107/18", ""],
  18: ["32/14 84/10 85/2 89/3 92/3 103/5", "86:13"],
  19: ["1/1", "41:4 75:9"],
  20: ["1/1 41/2 78/8 88/12 92/7 106/3", "39:19 86:6 88:11 123:11 131:12"],
  21: ["66/11", ""],
  22: ["19/17 20/6", "78:20"],
  23: ["", "45:5"],
  24: ["36/14 43/38", ""],
  26: ["1/1 210/4", "49:14"],
  27: ["", "33:7 44:17"],
  28: ["1/1", "23:10"],
  29: ["1/1", "29:5"],
  30: ["1/1 2/2", "4:3"],
  31: ["1/1", ""],
  32: ["1/1", "10:9"],
  36: ["1/1", ""],
  38: ["1/4 84/4", ""],
  39: ["11/9 14/6 17/12 36/15 39/9", "3:25 20:14"],
  40: ["1/1 71/6 73/7", "18:8 72:2"],
  41: ["1/1", ""],
  42: ["1/1 2/1 32/6", ""],
  43: ["1/1", "52:8"],
  44: ["1/1 34/3 43/3", ""],
  45: ["1/1", ""],
  46: ["1/1", ""],
  47: ["", "4:20"],
  52: ["1/1 13/6", ""],
  53: ["28/16", ""],
  55: ["1/1 10/3", "35:5"],
  56: ["22/2 25/6 42/3", "8:2 9:2 18:2 27:2 41:2 47:2"],
  57: ["13/27", ""],
  58: ["20/8", ""],
  67: ["", "9:5"],
  69: ["1/1", "25:5"],
  71: ["23/13", "23:9 24:3 25:5"],
  72: ["22/12", "22:7"],
  73: ["1/2", "15:4"],
  74: ["41/2", ""],
  75: ["16/6", ""],
  78: ["", "40:4"],
  79: ["37/3", ""],
  89: ["29/3", "15:8 16:7 23:3"],
  96: ["", "15:4"],
  97: ["", "3:2"],
  99: ["", "6:4"],
  101: ["1/1", ""],
  106: ["", "4:4"],
  107: ["6/3", ""],
  112: ["", "3:2"],
  114: ["", "4:3"],
};
const numbers = (list: string | undefined) => (list ?? "").split(" ").filter(Boolean).map((entry) => entry.split(/[/:]/u).map(Number) as [number, number]);
/** Looked up by the engine. The test on idle rows takes entries out. */
export const DIVISIONS = new Map(Object.entries(DIVISION).map(([surah, [joins, splits]]) => [Number(surah), { joins: new Map(numbers(joins)), splits: numbers(splits) }]));

/** The Kūfan verse and word at which a Meccan verse begins. */
function start(surah: number, ayah: number): [verse: number, word: number] {
  const division = DIVISIONS.get(surah);
  if (!division) return [ayah, 0];
  let count = 1, verse = 1, word = 0;
  while (count < ayah) {
    const inside = division.splits.find(([v, w]) => v === verse && w > word);
    if (inside) word = inside[1];
    else { verse++; word = 0; if (division.joins.has(verse - 1)) continue; }
    count++;
  }
  return [verse, word];
}

export interface KufanSite {
  /** The site of every table here: Kūfan surah:verse:word. */
  readonly site: string;
  /** A Kūfan word written as `parts` words, and which of them this is. */
  readonly part: number;
  readonly parts: number;
}

/** The Kūfan site of a word given in the count of the Meccan prints. */
export function kufanSite(reader: Transmitter, surah: number, ayah: number, index: number): KufanSite {
  let [verse, word] = start(surah, ayah), left = index;
  const joins = DIVISIONS.get(surah)?.joins;
  for (let words = joins?.get(verse); words !== undefined && word + left >= words; words = joins?.get(verse)) {
    left -= words - word;
    verse++; word = 0;
  }
  for (;;) {
    const span = SPANS[`${surah}:${verse}:${word}`], parts = span?.[reader] ?? 1;
    if (left < parts) return { site: `${surah}:${verse}:${word}`, part: left, parts };
    left -= parts; word += span?.hafs ?? 1;
  }
}
