import { ALEF, DAGGER_ALIF, SMALL_WAW, WAW } from "../../chars.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Orthographic final alifs after plural ū and the written form of ribā.
 * The decision uses letter and vowel structure, not the printed zero. */
export function qalunSeparators(positions: readonly ReadingPosition[]): ReadingPosition[] {
  const n = positions.length, last = positions[n - 1], before = positions[n - 2], prior = positions[n - 3], earlier = positions[n - 4];
  if (!last || last.base !== ALEF || last.vowel || last.tanwin || last.shadda || !before) return [...positions];
  const plural = before.base === WAW && !before.vowel && !before.tanwin && !before.shadda && (prior?.vowel === "damma" || prior?.vowel === "fatha");
  const smallWaw = before.base === SMALL_WAW && prior?.base === WAW && prior.vowel === "damma";
  const riba = before.base === DAGGER_ALIF && prior?.base === WAW && !prior.vowel && earlier?.vowel === "fatha";
  return plural || smallWaw || riba ? positions.map((p, i) => i === n - 1 ? { ...p, silent: "always" } : p) : [...positions];
}
