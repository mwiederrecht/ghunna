import { ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, MEEM, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Match the independently aligned ayyām stem when this edition writes two
 * yāʾ positions where the other text uses one doubled yāʾ and an alif seat. */
export function qalunAyyamSeats(target: readonly ReadingPosition[], source: Word): number | undefined {
  if (target.length !== source.letters.length) return undefined;
  for (let i = 1; i + 3 < target.length; i++) {
    const hamza = source.letters[i - 1], first = source.letters[i], seat = source.letters[i + 1];
    if (!hamza || !HAMZA_FAMILY.has(hamza.base) || hamza.vowel !== "fatha" || first?.base !== YEH ||
        !first.shadda || first.vowel !== "fatha" || seat?.base !== ALEF_MAKSURA || seat.vowel ||
        target[i]?.base !== YEH || target[i]?.vowel || target[i + 1]?.base !== YEH ||
        target[i + 2]?.base !== DAGGER_ALIF || source.letters[i + 2]?.base !== DAGGER_ALIF ||
        target[i + 3]?.base !== MEEM || source.letters[i + 3]?.base !== MEEM) continue;
    return i;
  }
  return undefined;
}
