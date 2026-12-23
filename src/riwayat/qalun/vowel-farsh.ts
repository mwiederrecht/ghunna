import { ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, FEH, HAH, KHAH, SEEN, TAH, TEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** The keys describe lexical families, not the output signs on a printed
 * word. The predicates below identify those keys from aligned lexical forms. */
export const QALUN_VOWEL_FARSH: readonly FarshEntry<"kasra" | "sukun">[] = [
  { everywhere: "present-hasiba", parameter: "fixed", readings: [{ name: "kasrah on sīn", option: "kasra" }], poemLines: [538] },
  { everywhere: "buyut", parameter: "fixed", readings: [{ name: "kasrah on bāʾ", option: "kasra" }], poemLines: [503] },
  { everywhere: "khutuwat", parameter: "fixed", readings: [{ name: "sukūn on ṭāʾ", option: "sukun" }], poemLines: [494] },
];

export function qalunVowelFarsh(word: readonly ReadingPosition[], source: Word):
  { index: number; selected: "kasra" | "sukun"; entry: FarshEntry<"kasra" | "sukun"> } | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  if (word[offset]?.base === ALEF_HAMZA_ABOVE) offset++;
  const present = [YEH, TEH].includes(word[offset]?.base ?? -1) && word[offset + 1]?.base === HAH &&
    word[offset + 2]?.base === SEEN && word[offset + 3]?.base === BEH;
  const root = offset + 2;
  if (present && source.letters[root]?.base === SEEN && source.letters[root]?.vowel === "fatha" &&
      (!word[root]?.vowel || word[root]?.vowel === "kasra")) return { index: root, selected: "kasra", entry: QALUN_VOWEL_FARSH[0]! };
  for (let i = 0; i + 3 < word.length; i++) {
    if (word[i]?.base === BEH && word[i + 1]?.base === YEH && word[i + 2]?.base === WAW && word[i + 3]?.base === TEH &&
        source.letters[i]?.base === BEH && source.letters[i]?.vowel === "damma" && (!word[i]?.vowel || word[i]?.vowel === "kasra"))
      return { index: i, selected: "kasra", entry: QALUN_VOWEL_FARSH[1]! };
    if (word[i]?.base === KHAH && word[i]?.vowel === "damma" && word[i + 1]?.base === TAH && !word[i + 1]?.vowel &&
        word[i + 2]?.base === WAW && word[i + 2]?.vowel === "fatha" && word[i + 3]?.base === DAGGER_ALIF &&
        word[i + 4]?.base === TEH && source.letters[i + 1]?.base === TAH && source.letters[i + 1]?.vowel === "damma")
      return { index: i + 1, selected: "sukun", entry: QALUN_VOWEL_FARSH[2]! };
  }
  return undefined;
}
