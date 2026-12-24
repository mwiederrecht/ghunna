import { AIN, ALEF, ALEF_HAMZA_ABOVE, HAH, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, YEH } from "../../chars.js";
import type { ReadingItem } from "./phonology.js";
import type { ReadingPosition } from "./reading-input.js";
import { openingReading } from "./opening-reading.js";

const groups: readonly { surahs: readonly number[]; bases: readonly number[] }[] = [
  { surahs: [2, 3, 29, 30, 31, 32], bases: [ALEF_HAMZA_ABOVE, LAM, MEEM] },
  { surahs: [7], bases: [ALEF_HAMZA_ABOVE, LAM, MEEM, SAD] },
  { surahs: [10, 11, 12, 14, 15], bases: [ALEF_HAMZA_ABOVE, LAM, REH] },
  { surahs: [13], bases: [ALEF_HAMZA_ABOVE, LAM, MEEM, REH] },
  { surahs: [19], bases: [KAF, HEH, YEH, AIN, SAD] }, { surahs: [20], bases: [TAH, HEH] },
  { surahs: [26, 28], bases: [TAH, SEEN, MEEM] }, { surahs: [27], bases: [TAH, SEEN] },
  { surahs: [36], bases: [YEH, SEEN] }, { surahs: [38], bases: [SAD] },
  { surahs: [40, 41, 42, 43, 44, 45, 46], bases: [HAH, MEEM] },
  { surahs: [50], bases: [QAF] }, { surahs: [68], bases: [NOON] },
];

/** The opening letter names are established by their sūrah and exact base
 * sequence, independently of the printed vowel and recitation marks. The
 * second word of al-Shūrā is a verse of its own in the Kūfan count. */
export function openingWord(surah: number, ayah: number, word: number, positions: readonly ReadingPosition[]): ReadingItem[] | undefined {
  const bases = surah === 42 && (ayah === 1 && word === 1 || ayah === 2 && word === 0) ? [AIN, SEEN, QAF] : ayah === 1 && word === 0 ? groups.find((group) => group.surahs.includes(surah))?.bases : undefined;
  if (!bases || positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  return openingReading(positions.map((p) => ({ ...p, base: p.base === ALEF_HAMZA_ABOVE ? ALEF : p.base,
    vowel: null, tanwin: null, shadda: false, sukun: false, silent: null })));
}
