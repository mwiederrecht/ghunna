import { ALEF, ALEF_HAMZA_ABOVE, LAM, MEEM } from "../../chars.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { openingReading } from "../common/opening-reading.js";

/** Qālūn's own 3:1 contains the opening letters and the divine name in
 * one verse. The audible letter names come from the cited opening, not the
 * printed vowels used to represent them. */
export function qalunAlImranOpening(positions: readonly ReadingPosition[]): ReadingItem[] | undefined {
  if (positions.length !== 3 || positions.some((p, i) => p.base !== [ALEF_HAMZA_ABOVE, LAM, MEEM][i])) return undefined;
  return openingReading(positions.map((p, i) => ({ ...p, base: i === 0 ? ALEF : p.base,
    vowel: null, tanwin: null, shadda: false, sukun: false, silent: null })));
}
