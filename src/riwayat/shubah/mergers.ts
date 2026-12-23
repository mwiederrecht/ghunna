/**
 * Named, source-identified cases. This table is intentionally not a general
 * small-idghām classifier; a caller must identify the lexical case first.
 * Al-Shāṭibiyyah 274–285 and al-Wāfī on those lines.
 */
export const SHUBAH_MERGERS = {
  "yasin-wal-quran": { line: 281, readings: ["merge"] },
  "nun-wal-qalam": { line: 281, readings: ["merge"] },
  "sad-maryam": { line: 282, readings: ["clear"] },
  "yurid-thawab": { line: 282, readings: ["clear"] },
  "labithtu": { line: 282, readings: ["clear"] },
  "ta-sin-mim": { line: 283, readings: ["merge"] },
  "akhadhtu": { line: 283, readings: ["merge"] },
  "ittakhadhtu": { line: 283, readings: ["merge"] },
  "irkab-maana": { line: 284, readings: ["merge"] },
  "yalhath-dhalik": { line: 284, readings: ["merge"] },
  "maliyah-halak": { line: 276, readings: ["merge", "clear-with-sakt"] },
} as const;
export type ShubahMergerCase = keyof typeof SHUBAH_MERGERS;
export function shubahMerger(kind: ShubahMergerCase): (typeof SHUBAH_MERGERS)[ShubahMergerCase] {
  return SHUBAH_MERGERS[kind];
}
