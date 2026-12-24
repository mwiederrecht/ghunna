import { FEH, HAH, HEH, LAM, MEEM, NOON, WAW, YEH, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { LetterEdit } from "../common/align-word.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** Al-Wāfī 578: Nāfiʿ reads the present yuḥzinu family with ḍammah on yāʾ
 * and kasrah on zāy except lā yaḥzunuhumu l-fazaʿ in al-Anbiyāʾ.
 * Identify the transitive stem from the independent yaḥzunu reading.
 * Intransitive yaḥzanu and the exception retain their own vowels. */
export const QALUN_HUZN: FarshEntry<"yuhzinu"> = {
  everywhere: "yuhzinu", parameter: "fixed", readings: [{ name: "yuḥzinu", option: "yuhzinu" }], poemLines: [578],
};

export function qalunHuzn(word: readonly ReadingPosition[], source: Word): LetterEdit[] | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = 0;
  const letters = source.letters;
  while (offset < 2 && [WAW, FEH, LAM].includes(letters[offset]?.base ?? -1)) offset++;
  if (![YEH, HAH, ZAIN, NOON].every((base, i) =>
    letters[offset + i]?.base === base && word[offset + i]?.base === base)) return undefined;
  if (letters[offset]?.vowel !== "fatha" || letters[offset + 2]?.vowel !== "damma") return undefined;
  if (word.length === offset + 6 && letters[offset + 4]?.base === HEH && letters[offset + 5]?.base === MEEM)
    return undefined;
  return [{ index: offset, vowel: "damma" }, { index: offset + 2, vowel: "kasra" }];
}
