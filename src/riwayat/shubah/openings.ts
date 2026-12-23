import { AIN, ALEF, HAH, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, YEH } from "../../chars.js";

const opening = (surah: number, letterIndex: number, letter: number, line: number) =>
  ({ surah, ayah: 1, wordIndex: 0, letterIndex, letter, line, readings: ["inclined"] as const, hafs: "open" as const });

/** Al-Shāṭibiyyah 738–740 and al-Wāfī. Indices are zero-based within the
 * first word of the corresponding supplied Shuʿbah verse. */
export const SHUBAH_OPENING_INCLINATIONS = [
  ...[10, 11, 12].map((surah) => opening(surah, 2, REH, 738)),
  opening(13, 3, REH, 738),
  ...[14, 15].map((surah) => opening(surah, 2, REH, 738)),
  opening(19, 1, HEH, 739), opening(19, 2, YEH, 739),
  opening(20, 0, TAH, 738), opening(20, 1, HEH, 740),
  ...[26, 27, 28].map((surah) => opening(surah, 0, TAH, 738)),
  opening(36, 0, YEH, 738),
  ...[40, 41, 42, 43, 44, 45, 46].map((surah) => opening(surah, 0, HAH, 740)),
] as const;

/** Data selection is positional; no printed inclination mark is read. */
export function shubahOpeningInclination(surah: number, ayah: number, wordIndex: number, letterIndex: number):
  { readonly line: number; readonly readings: readonly ["inclined"]; readonly hafs: "open" } | undefined {
  const entry = SHUBAH_OPENING_INCLINATIONS.find((item) => item.surah === surah && item.ayah === ayah &&
    item.wordIndex === wordIndex && item.letterIndex === letterIndex);
  return entry && { line: entry.line, readings: entry.readings, hafs: entry.hafs };
}

/** The names of the separate opening letters, al-Shāṭibiyyah 177–178.
 * A caller supplies the letter identity and the exceptional 3:1 junction;
 * no written madd or inclination sign is used as an input. */
export function shubahOpeningMadd(letter: number, context: {
  readonly surah: number; readonly ayah: number; readonly continuesToDivineName: boolean;
}): { readonly line: number; readonly durations: readonly number[] } | undefined {
  if (letter === MEEM && context.surah === 3 && context.ayah === 1 && context.continuesToDivineName) return { line: 177, durations: [6, 2] };
  if ([LAM, MEEM, KAF, SAD, QAF, SEEN, NOON].includes(letter)) return { line: 177, durations: [6] };
  if (letter === AIN) return { line: 177, durations: [6, 4] };
  if ([TAH, HEH, REH, YEH, HAH].includes(letter)) return { line: 178, durations: [2] };
  if (letter === ALEF) return { line: 178, durations: [] };
  return undefined;
}
