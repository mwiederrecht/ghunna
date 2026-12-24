import { HEH, LAM, MEEM, YEH, HAMZA_FAMILY } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** The written yāʾ in malaʾihī is a spelling carrier. Both independently
 * aligned words establish this lexical form; its printed zero is irrelevant. */
export function qalunMalaihiSilentYa(target: readonly ReadingPosition[], source: Word, index: number): boolean {
  if (index < 3) return false;
  const targetStem = target.slice(index - 3, index + 2), original = source.letters.slice(index - 3, index + 2);
  return targetStem.length === 5 && original.length === 5 && [targetStem, original].every((stem) =>
    stem[0]?.base === MEEM && stem[0].vowel === "fatha" && stem[1]?.base === LAM && stem[1].vowel === "fatha" &&
    HAMZA_FAMILY.has(stem[2]?.base ?? -1) && stem[2]?.vowel === "kasra" && stem[3]?.base === YEH &&
    stem[4]?.base === HEH && stem[4]?.vowel === "kasra");
}
