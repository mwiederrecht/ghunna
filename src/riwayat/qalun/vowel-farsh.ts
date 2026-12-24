import { ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, FEH, GHAIN, HAH, HAMZA_FAMILY, KAF, KHAH, LAM, MEEM, NOON, REH, SEEN, TAH, TEH, TEH_MARBUTA, THAL, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingPosition } from "../common/reading-input.js";
import type { WordFamily } from "../common/word-reader.js";

/** The keys describe lexical families, not the output signs on a printed
 * word. The predicates below identify those keys from aligned lexical forms. */
export const QALUN_VOWEL_FARSH: readonly FarshEntry<"kasra" | "sukun" | "damma" | "fatha">[] = [
  { everywhere: "present-hasiba", parameter: "fixed", readings: [{ name: "kasrah on sīn", option: "kasra" }], poemLines: [538] },
  { everywhere: "buyut", parameter: "fixed", readings: [{ name: "kasrah on bāʾ", option: "kasra" }], poemLines: [503] },
  { everywhere: "khutuwat", parameter: "fixed", readings: [{ name: "sukūn on ṭāʾ", option: "sukun" }], poemLines: [494] },
  { everywhere: "ukul", parameter: "fixed", readings: [{ name: "sukūn on kāf", option: "sukun" }], poemLines: [524] },
  { everywhere: "rubwa", parameter: "fixed", readings: [{ name: "ḍammah on rāʾ", option: "damma" }], poemLines: [525] },
  { everywhere: "gharfah", parameter: "fixed", readings: [{ name: "fatḥah on ghayn", option: "fatha" }], poemLines: [518] },
  { everywhere: "mitta-family", parameter: "fixed", readings: [{ name: "kasrah on mīm", option: "kasra" }], poemLines: [574] },
  { everywhere: "udhun-family", parameter: "fixed", readings: [{ name: "sukūn on dhāl", option: "sukun" }], poemLines: [616, 617] },
];

function vowelFarsh(word: readonly ReadingPosition[], source: Word):
  { index: number; selected: "kasra" | "sukun" | "damma" | "fatha"; entry: FarshEntry<"kasra" | "sukun" | "damma" | "fatha"> } | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  if (word[offset]?.base === ALEF_HAMZA_ABOVE) offset++;
  if (word[offset]?.base === LAM && source.letters[offset]?.vowel === "kasra" && [YEH, TEH].includes(word[offset + 1]?.base ?? -1)) offset++;
  const present = [YEH, TEH].includes(word[offset]?.base ?? -1) && word[offset + 1]?.base === HAH &&
    word[offset + 2]?.base === SEEN && word[offset + 3]?.base === BEH;
  const root = offset + 2;
  if (present && source.letters[root]?.base === SEEN && source.letters[root]?.vowel === "fatha") return { index: root, selected: "kasra", entry: QALUN_VOWEL_FARSH[0]! };
  // The independently aligned ʾudhun stem identifies the noun; the
  // selected sukūn does not depend on its printed sukūn mark.
  for (let i = 0; i + 2 < word.length; i++) {
    if (HAMZA_FAMILY.has(word[i]?.base ?? -1) && HAMZA_FAMILY.has(source.letters[i]?.base ?? -1) &&
        source.letters[i]?.vowel === "damma" && word[i + 1]?.base === THAL && source.letters[i + 1]?.base === THAL &&
        source.letters[i + 1]?.vowel === "damma" && word[i + 2]?.base === NOON && source.letters[i + 2]?.base === NOON)
      return { index: i + 1, selected: "sukun", entry: QALUN_VOWEL_FARSH[7]! };
  }
  // Mittum, mittu and mitnā: identify the moving mīm and the rest of the
  // independently aligned verb, including forms where Ḥafṣ also has kasrah.
  const mim = word[offset], ta = word[offset + 1], suffix = word[offset + 2];
  if (mim?.base === MEEM && source.letters[offset]?.base === MEEM &&
      ta?.base === TEH && source.letters[offset + 1]?.base === TEH &&
      (source.letters[offset + 1]?.shadda && (word.length === offset + 2 || suffix?.base === MEEM && word.length === offset + 3) ||
       suffix?.base === NOON && word[offset + 3]?.base === ALEF && word.length === offset + 4))
    return { index: offset, selected: "kasra", entry: QALUN_VOWEL_FARSH[6]! };
  for (let i = 0; i + 3 < word.length; i++) {
    if (word[i]?.base === BEH && word[i + 1]?.base === YEH && word[i + 2]?.base === WAW && word[i + 3]?.base === TEH &&
        source.letters[i]?.base === BEH && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "kasra", entry: QALUN_VOWEL_FARSH[1]! };
    if (word[i]?.base === KHAH && source.letters[i]?.vowel === "damma" && word[i + 1]?.base === TAH &&
        word[i + 2]?.base === WAW && source.letters[i + 2]?.vowel === "fatha" && word[i + 3]?.base === DAGGER_ALIF &&
        word[i + 4]?.base === TEH && source.letters[i + 1]?.base === TAH && source.letters[i + 1]?.vowel === "damma")
      return { index: i + 1, selected: "sukun", entry: QALUN_VOWEL_FARSH[2]! };
  }
  for (let i = 0; i + 1 < word.length; i++) {
    if (i > 0 && word[i]?.base === KAF && HAMZA_FAMILY.has(word[i - 1]?.base ?? -1) && source.letters[i - 1]?.vowel === "damma" &&
        word[i + 1]?.base === LAM && source.letters[i]?.base === KAF && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "sukun", entry: QALUN_VOWEL_FARSH[3]! };
    if (word[i]?.base === REH && word[i + 1]?.base === BEH && word[i + 2]?.base === WAW &&
        word[i + 3]?.base === TEH_MARBUTA && source.letters[i]?.base === REH && source.letters[i]?.vowel === "fatha")
      return { index: i, selected: "damma", entry: QALUN_VOWEL_FARSH[4]! };
    // Ghurfatan of the river in al-Baqarah alone; al-ghurfah, the high
    // chamber of al-Furqān, has ḍammah for everyone.
    if (i === 0 && word[i]?.base === GHAIN && word[i + 1]?.base === REH && word[i + 2]?.base === FEH &&
        word[i + 3]?.base === TEH_MARBUTA && source.letters[i]?.base === GHAIN && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "fatha", entry: QALUN_VOWEL_FARSH[5]! };
  }
  return undefined;
}

/** One family for each table entry, so that a word is reported once. */
export const QALUN_VOWEL_FAMILIES: readonly WordFamily[] = QALUN_VOWEL_FARSH.map((entry) => ({ entry, edits: (target, source) => {
  const found = vowelFarsh(target, source);
  return found?.entry === entry ? [{ index: found.index, vowel: found.selected === "sukun" ? null : found.selected }] : undefined;
} }));
