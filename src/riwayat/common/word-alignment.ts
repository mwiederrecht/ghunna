import { tanwinSkeleton } from "./tanwin-key.js";
import type { Word } from "../../tokenizer.js";

/** An alignment is evidence for the identity of a word, not a recitation
 * rule. The caller must reject gaps and ambiguous lexical matches. */
export interface WordMatch { sourceIndex: number; strength: "exact" | "weak"; }
const weak = (value: string) => value.replace(/[اوي]/gu, "");

/** Banded global alignment of two ordered word streams of the same sūrah.
 * Filler alifs and changed hamzah seats allow a weak (not authoritative)
 * match. Unmatched words are left undefined. */
export function alignWords(target: readonly Word[], source: readonly Word[]): Array<WordMatch | undefined> {
  const n = target.length, m = source.length, band = Math.abs(n - m) + 48, width = 2 * band + 1;
  const targetKey = target.map(tanwinSkeleton), sourceKey = source.map(tanwinSkeleton);
  const targetWeak = targetKey.map(weak), sourceWeak = sourceKey.map(weak);
  const directions = new Uint8Array((n + 1) * width);
  let previous = new Float64Array(width).fill(Infinity), current = new Float64Array(width).fill(Infinity);
  for (let j = 0; j <= Math.min(m, band); j++) { previous[band + j] = j * 2; if (j) directions[band + j] = 3; }
  for (let i = 1; i <= n; i++) {
    current.fill(Infinity);
    for (let j = Math.max(0, i - band); j <= Math.min(m, i + band); j++) {
      const k = band + j - i;
      const deletion = k + 1 < width ? previous[k + 1]! + 2 : Infinity;
      const insertion = k > 0 ? current[k - 1]! + 2 : Infinity;
      let diagonal = Infinity;
      if (j) {
        const exact = targetKey[i - 1] === sourceKey[j - 1];
        const comparable = targetWeak[i - 1]!.length > 1 && targetWeak[i - 1] === sourceWeak[j - 1];
        diagonal = previous[k]! + (exact ? 0 : comparable ? 1 : 5);
      }
      const best = Math.min(diagonal, deletion, insertion); current[k] = best;
      directions[i * width + k] = best === diagonal ? 1 : best === deletion ? 2 : 3;
    }
    [previous, current] = [current, previous];
  }
  const result: Array<WordMatch | undefined> = Array(n);
  let i = n, j = m;
  while (i || j) {
    const k = band + j - i, direction = directions[i * width + k];
    if (direction === 1) {
      const exact = targetKey[i - 1] === sourceKey[j - 1];
      const comparable = targetWeak[i - 1]!.length > 1 && targetWeak[i - 1] === sourceWeak[j - 1];
      if (exact || comparable) result[i - 1] = { sourceIndex: j - 1, strength: exact ? "exact" : "weak" };
      i--; j--;
    } else if (direction === 2) i--;
    else if (direction === 3) j--;
    else throw new Error(`alignment traceback outside band at ${i},${j}`);
  }
  return result;
}
