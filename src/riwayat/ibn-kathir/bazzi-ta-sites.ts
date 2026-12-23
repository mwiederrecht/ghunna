import { BAZZI_DOUBLED_TA } from "./bazzi-doubled-ta.js";

/** Edition-specific anchors in the same order as the source-named 31 sites.
 * Each position has been checked against both editions; the coordinates do
 * not select a reading from print marks. Word indices are zero-based. */
const coordinates = [
  [2, 266, 14], [4, 96, 2], [3, 103, 5], [6, 154, 8], [5, 3, 42],
  [7, 116, 8], [26, 44, 5], [20, 68, 4], [15, 8, 1], [26, 220, 4],
  [26, 221, 0], [97, 5, 0], [37, 25, 3], [92, 14, 2], [24, 15, 1],
  [11, 105, 3], [11, 3, 18], [11, 56, 1], [24, 52, 6], [60, 9, 15],
  [8, 20, 7], [8, 47, 4], [33, 33, 4], [33, 52, 8], [9, 52, 2],
  [67, 8, 1], [68, 38, 4], [80, 10, 2], [49, 13, 10], [49, 11, 26], [49, 12, 12],
] as const;

export const BAZZI_TA_SITES = coordinates.map(([surah, ayah, word], index) => ({
  surah, bazzi: { ayah, word }, qunbul: { ayah, word },
  phrase: BAZZI_DOUBLED_TA[index]!.phrase, lines: BAZZI_DOUBLED_TA[index]!.lines,
}));
