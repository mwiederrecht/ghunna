import { ALEF, BEH, FEH, HAMZA_FAMILY, LAM, NOON, QAF, REH, SEEN, TEH, WAW, YEH } from "../../chars.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Lexemes whose Qālūn spelling has an extra yāʾ after a final hamzah.
 * The independently aligned word must additionally establish its reading. */
const STEMS: readonly (readonly number[])[] = [
  [TEH, LAM, QAF, ALEF, -1], // tilqāʾ
  [-1, YEH, TEH, ALEF, -1], // ītāʾ
  [-1, ALEF, NOON, ALEF, -1], // ānāʾ
  [WAW, REH, ALEF, -1], // warāʾ
  [ALEF, LAM, SEEN, YEH, -1], // al-sayyiʾ
];

export function qalunExtraHamzaYa(target: readonly ReadingPosition[]): number | undefined {
  const last = target.length - 1;
  if (last < 1 || target[last]?.base !== YEH || !HAMZA_FAMILY.has(target[last - 1]?.base ?? -1) || target[last - 1]?.vowel !== "kasra") return undefined;
  const bases = target.slice(0, last).map((position) => HAMZA_FAMILY.has(position.base) ? -1 : position.base);
  const forms = [bases];
  if ([WAW, FEH, BEH, LAM].includes(bases[0] ?? -1)) forms.push(bases.slice(1));
  return forms.some((form) => STEMS.some((stem) => stem.length === form.length && stem.every((base, i) => base === form[i]))) ? last : undefined;
}
