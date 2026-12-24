/** Source-reviewed correspondences in which the supplied editions split
 * the same passage into different numbers of printed words. The word indices
 * are edition-specific; these records are not a general tokenizer. */
export type SpanRef = readonly [number, number, number];
export interface ReviewedSpan {
  id: string;
  farshId: string;
  lines: readonly number[];
  duri: readonly SpanRef[];
  susi: readonly SpanRef[];
  hafs: readonly SpanRef[];
  /** References still marked unpaired by the provisional matcher. */
  unmatchedDuri: readonly SpanRef[];
  unmatchedHafs: readonly SpanRef[];
  /** Weak pair replaced by this more accurate span, when present. */
  weak: readonly { duri: SpanRef; hafs: SpanRef }[];
  analysis: "same-joined-spelling" | "nun-lam" | "wa-an-vs-aw-an";
  source: string;
}

export const REVIEWED_SPANS: readonly ReviewedSpan[] = [
  { id: "maliya-yasin", farshId: "maliya-la-abudu-yasin", lines: [419,992], duri: [[36,21,0],[36,21,1]], susi: [[36,21,0],[36,21,1]], hafs: [[36,22,0]], unmatchedDuri: [[36,21,0],[36,21,1]], unmatchedHafs: [[36,22,0]], weak: [], analysis: "same-joined-spelling", source: "al-Shatibiyyah 419 and 992 with al-Wafi" },
  { id: "aw-abauna-saffat", farshId: "aw-abauna-saffat", lines: [996], duri: [[37,17,0],[37,17,1]], susi: [[37,17,0],[37,17,1]], hafs: [[37,17,0]], unmatchedDuri: [[37,17,0]], unmatchedHafs: [], weak: [{ duri: [37,17,1], hafs: [37,17,0] }], analysis: "same-joined-spelling", source: "al-Shatibiyyah 996 with al-Wafi: both Abu Amr and Hafs have fatha on waw" },
  { id: "wa-an-aw-an-ghafir", farshId: "wa-an-yuzhira-ghafir", lines: [1010,1011], duri: [[40,26,12]], susi: [[40,26,12]], hafs: [[40,26,12],[40,26,13]], unmatchedDuri: [[40,26,12]], unmatchedHafs: [[40,26,12],[40,26,13]], weak: [], analysis: "wa-an-vs-aw-an", source: "al-Shatibiyyah 1010–1011 with al-Wafi" },
  { id: "naa-bijanibihi-fussilat", farshId: "naa-bijanibihi-fussilat", lines: [312,313], duri: [[41,50,5]], susi: [[41,50,5]], hafs: [[41,51,5],[41,51,6]], unmatchedDuri: [[41,50,5]], unmatchedHafs: [[41,51,5],[41,51,6]], weak: [], analysis: "same-joined-spelling", source: "al-Shatibiyyah 312–313 with al-Wafi; the al-Susi inclination disagreement is retained in inclination.ts" },
  { id: "an-law-jinn", farshId: "an-law-jinn", lines: [286,287,288,289,290,1085], duri: [[72,16,0],[72,16,1]], susi: [[72,16,0],[72,16,1]], hafs: [[72,16,0]], unmatchedDuri: [[72,16,0],[72,16,1]], unmatchedHafs: [[72,16,0]], weak: [], analysis: "nun-lam", source: "al-Shatibiyyah 286–290 with al-Wafi; Ghayth al-Naf on al-Jinn lists an law among the readings shared by the readers" },
  { id: "an-lan-muzzammil", farshId: "an-lan-muzzammil", lines: [286,287,288,289,290,1089], duri: [[73,20,20]], susi: [[73,20,20]], hafs: [[73,20,20],[73,20,21]], unmatchedDuri: [], unmatchedHafs: [[73,20,20]], weak: [{ duri: [73,20,20], hafs: [73,20,21] }], analysis: "nun-lam", source: "al-Shatibiyyah 286–290 with al-Wafi" },
];
