/**
 * Index-mapping layer between the canonical text (Tanzil current) and the
 * reference text (Tanzil ca. 2017) that cpfair's annotation indices are pinned to.
 *
 * The reference JSON gives codepoint ranges into the 2017 text. To compare its
 * annotations with engine output over the canonical text, we project reference
 * ranges onto canonical coordinates per verse.
 *
 * Mapping semantics (per codepoint index in the reference text):
 *  - index inside an unchanged ("=") region → exact canonical index
 *  - index inside a replaced segment → mapped to the corresponding canonical
 *    segment's boundaries, flagged `approx: true` (e.g. 2017 `ء` at one index
 *    maps onto canonical `ـٔ` spanning two)
 * End indices are treated as exclusive throughout (cpfair's `end` is exclusive).
 */
import { diffOps, toCodepoints } from "./text-diff.ts";

export interface MappedRange {
  start: number;
  end: number; // exclusive
  approx: boolean; // true if either endpoint fell inside a replaced segment
}

export interface VerseIndexMap {
  /** map an reference-text codepoint range onto canonical-text coordinates */
  mapRange(start: number, end: number): MappedRange;
  identical: boolean;
}

const IDENTITY: VerseIndexMap = {
  mapRange: (start, end) => ({ start, end, approx: false }),
  identical: true,
};

/**
 * Build the map for one verse. `canon` and `reference` are the verse texts.
 */
export function buildVerseIndexMap(canon: string, reference: string): VerseIndexMap {
  if (canon === reference) return IDENTITY;

  const a = toCodepoints(canon);
  const b = toCodepoints(reference);
  const ops = diffOps(a, b);

  // For each reference codepoint index, record its canonical anchor:
  //  exact[j] = canonical index if op "=", else -1
  // and for replaced segments, the canonical [segStart, segEnd) they map onto.
  const exact = new Int32Array(b.length + 1).fill(-1);
  const segStart = new Int32Array(b.length + 1).fill(-1);
  const segEnd = new Int32Array(b.length + 1).fill(-1);
  const segFirst = new Uint8Array(b.length + 1); // j is the first reference index of its segment

  {
    let i = 0, j = 0, k = 0;
    while (k < ops.length) {
      if (ops[k]![0] === "=") { exact[j] = i; i++; j++; k++; continue; }
      // consume a whole -/+ run as one replaced segment
      const cStart = i, oStart = j;
      while (k < ops.length && ops[k]![0] !== "=") {
        if (ops[k]![0] === "-") i++;
        else j++;
        k++;
      }
      for (let jj = oStart; jj < j; jj++) { segStart[jj] = cStart; segEnd[jj] = i; }
      if (oStart < j) segFirst[oStart] = 1;
      else {
        // pure deletion (canonical has content, 2017 has none at this point):
        // the reference boundary at oStart maps to cStart; record via segStart on
        // the boundary position if it isn't an exact match already
        if (exact[oStart]! < 0) { segStart[oStart] = cStart; segEnd[oStart] = i; segFirst[oStart] = 1; }
      }
    }
    // one-past-the-end position maps exactly
    exact[b.length] = a.length;
  }

  /**
   * Map an reference position with boundary semantics: position j is the boundary
   * before codepoint j. Boundaries at "=" codepoints and at the first index of
   * a replaced segment map exactly; boundaries strictly inside a segment are
   * approximate and round toward `roundUp`.
   */
  function mapPoint(j: number, roundUp: boolean): { idx: number; approx: boolean } {
    if (j < 0 || j > b.length) throw new Error(`reference index ${j} out of range 0..${b.length}`);
    const e = exact[j]!;
    if (e >= 0) return { idx: e, approx: false };
    if (segFirst[j]) return { idx: segStart[j]!, approx: false };
    return { idx: roundUp ? segEnd[j]! : segStart[j]!, approx: true };
  }

  return {
    identical: false,
    mapRange(start, end) {
      if (end < start) throw new Error(`bad range ${start}..${end}`);
      const s = mapPoint(start, false);
      // exclusive end: the position `end` itself; if inside a segment, round up
      const ePt = mapPoint(end, true);
      return { start: s.idx, end: ePt.idx, approx: s.approx || ePt.approx };
    },
  };
}
