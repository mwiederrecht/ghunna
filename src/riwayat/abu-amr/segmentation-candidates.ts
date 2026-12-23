import { tanwinSkeleton } from "../common/tanwin-key.js";
import type { AlignmentRow, ReferencedWord } from "./alignment-ledger.js";

export interface SegmentationCandidate {
  /** Inclusive start and exclusive end in the supplied alignment rows. */
  rowStart: number;
  rowEnd: number;
  target: readonly ReferencedWord[];
  source: readonly ReferencedWord[];
  overlap: "unique" | "ambiguous";
}

/** Find local 1:n or n:1 candidates with equal concatenated lexical keys.
 * Exact one-word matches are anchors and are never crossed. A weak match may
 * be reconsidered, but no row is removed: callers must review the reading,
 * boundaries and overlapping candidates independently. Printed outcome
 * hints do not contribute to tanwinSkeleton. */
export function segmentationCandidates(rows: readonly AlignmentRow[], maxParts = 4): SegmentationCandidate[] {
  if (!Number.isInteger(maxParts) || maxParts < 2 || maxParts > 8) throw new RangeError("maxParts must be 2–8");
  const found: Omit<SegmentationCandidate, "overlap">[] = [];
  for (let start = 0; start < rows.length; start++) {
    const target: ReferencedWord[] = [], source: ReferencedWord[] = [];
    let hasGap = false;
    for (let end = start; end < rows.length && end < start + maxParts + 1; end++) {
      const row = rows[end]!;
      if (row.kind === "match" && row.strength === "exact") break;
      if (row.kind !== "source-only") target.push(row.target);
      if (row.kind !== "target-only") source.push(row.source);
      if (row.kind !== "match") hasGap = true;
      if (target.length > maxParts || source.length > maxParts) break;
      if (!hasGap || !((target.length === 1 && source.length >= 2) || (source.length === 1 && target.length >= 2))) continue;
      const targetKeys = target.map(item => tanwinSkeleton(item.word)), sourceKeys = source.map(item => tanwinSkeleton(item.word));
      if (targetKeys.some(key => !key) || sourceKeys.some(key => !key)) continue;
      if (targetKeys.join("") === sourceKeys.join("")) found.push({ rowStart: start, rowEnd: end + 1, target: [...target], source: [...source] });
    }
  }
  return found.map((candidate, i) => ({ ...candidate, overlap: found.some((other, j) => j !== i && candidate.rowStart < other.rowEnd && other.rowStart < candidate.rowEnd) ? "ambiguous" : "unique" }));
}
