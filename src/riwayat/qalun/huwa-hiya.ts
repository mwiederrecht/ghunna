import { ALEF_MAKSURA, FEH, HEH, LAM, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Al-Wāfī on Shāṭibiyyah 449–450: the hāʾ of huwa/hiya is sākin after
 * the attached conjunction or lām. One thumma-huwa site is also included;
 * a fresh start on that separate word restores its initial vowel. */
export function qalunHuwaHiya(target: readonly ReadingPosition[], source: Word, ref: { surah: number; ayah: number } | undefined,
  start: boolean): { index: number; sukun: boolean } | undefined {
  if (target.length !== source.letters.length) return undefined;
  const prefixed = target.length === 3 && [WAW, FEH, LAM].includes(target[0]!.base) && target[1]?.base === HEH &&
    [WAW, YEH].includes(target[2]?.base ?? -1);
  const thumma = target.length === 2 && target[0]?.base === HEH && target[1]?.base === WAW &&
    target[0].word === 12 && ref?.surah === 28 && ref.ayah === 61;
  if (!prefixed && !thumma) return undefined;
  if (target.some((p, i) => p.base !== source.letters[i]?.base &&
      !([YEH, ALEF_MAKSURA].includes(p.base) && [YEH, ALEF_MAKSURA].includes(source.letters[i]?.base ?? -1)))) return undefined;
  const index = prefixed ? 1 : 0;
  if (source.letters[index]?.vowel !== (target[index + 1]?.base === WAW ? "damma" : "kasra")) return undefined;
  return { index, sukun: prefixed || !start };
}
