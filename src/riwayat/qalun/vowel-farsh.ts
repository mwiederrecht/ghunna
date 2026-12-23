import { ALEF_HAMZA_ABOVE, BEH, FEH, HAH, SEEN, TEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** The keys describe lexical families, not the output signs on a printed
 * word. The predicates below identify those keys from aligned lexical forms. */
export const QALUN_VOWEL_FARSH: readonly FarshEntry<"kasra">[] = [
  { everywhere: "present-hasiba", parameter: "fixed", readings: [{ name: "kasrah on sīn", option: "kasra" }], poemLines: [538] },
  { everywhere: "buyut", parameter: "fixed", readings: [{ name: "kasrah on bāʾ", option: "kasra" }], poemLines: [503] },
];

export function qalunVowelFarsh(word: readonly ReadingPosition[], source: Word):
  { index: number; entry: FarshEntry<"kasra"> } | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  if (word[offset]?.base === ALEF_HAMZA_ABOVE) offset++;
  const present = [YEH, TEH].includes(word[offset]?.base ?? -1) && word[offset + 1]?.base === HAH &&
    word[offset + 2]?.base === SEEN && word[offset + 3]?.base === BEH;
  const root = offset + 2;
  if (present && source.letters[root]?.base === SEEN && source.letters[root]?.vowel === "fatha" &&
      (!word[root]?.vowel || word[root]?.vowel === "kasra")) return { index: root, entry: QALUN_VOWEL_FARSH[0]! };
  for (let i = 0; i + 3 < word.length; i++) {
    if (word[i]?.base === BEH && word[i + 1]?.base === YEH && word[i + 2]?.base === WAW && word[i + 3]?.base === TEH &&
        source.letters[i]?.base === BEH && source.letters[i]?.vowel === "damma" && (!word[i]?.vowel || word[i]?.vowel === "kasra"))
      return { index: i, entry: QALUN_VOWEL_FARSH[1]! };
  }
  return undefined;
}
