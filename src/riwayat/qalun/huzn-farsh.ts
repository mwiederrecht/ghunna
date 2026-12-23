import { FEH, HAH, LAM, WAW, YEH, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Al-Wāfī 578: Nāfiʿ reads the present yuḥzinu family with ḍammah on yāʾ
 * and kasrah on zāy everywhere it occurs. */
export const QALUN_HUZN: FarshEntry<"yuhzinu"> = {
  everywhere: "yuhzinu", parameter: "fixed", readings: [{ name: "yuḥzinu", option: "yuhzinu" }], poemLines: [578],
};

export function qalunHuzn(word: readonly ReadingPosition[], source: Word): { head: number; zay: number } | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = 0;
  while (offset < 2 && word[offset] && [WAW, FEH, LAM].includes(word[offset]!.base) && word[offset]!.vowel === "fatha") offset++;
  if (word[offset]?.base !== YEH || word[offset + 1]?.base !== HAH || word[offset + 2]?.base !== ZAIN ||
      source.letters[offset]?.base !== YEH || source.letters[offset + 1]?.base !== HAH || source.letters[offset + 2]?.base !== ZAIN ||
      word[offset]?.vowel !== "damma" || word[offset + 2]?.vowel !== "kasra") return undefined;
  return { head: offset, zay: offset + 2 };
}
