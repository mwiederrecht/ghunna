import { KHAH, TEH, THAL } from "../../chars.js";
import { HAFS_MERGER_PAIRS, type MergerPair } from "../common/mergers.js";
import type { Vowel } from "../../tokenizer.js";

type Letter = { readonly base: number; readonly vowel: Vowel | null };

/** Index of the still dhāl of akhadhtu and ittakhadhtu in every form, which
 * Shuʿbah merges into the tāʾ and Ḥafṣ keeps clear (283). A moving dhāl
 * (ittakhadhat), ʿudhtu and nabadhtuhā (279) are other words. */
export function akhadhtuDhal(word: readonly Letter[]): number {
  return word.findIndex((l, i) => l.base === THAL && !l.vowel && word[i - 1]?.base === KHAH && word[i + 1]?.base === TEH);
}

/** Mergers of a still letter into another. All other meetings of 255 to 285
 * are as Ḥafṣ has them: idh, qad, the feminine tāʾ, hal and bal stay clear
 * before the letters in dispute (260, 263, 267, 273), as do the bāʾ before fāʾ
 * and the rāʾ before lām (277 to 280), ṣād dhikr, yurid thawāb and labithtu
 * (282); irkab maʿanā and yalhath dhālika merge (284). Without the light
 * pause of Ḥafṣ (831), man rāqin and bal rāna fall under the general rule. */
export const SHUBAH_MERGER_PAIRS: readonly MergerPair[] = [
  ...HAFS_MERGER_PAIRS,
  { first: THAL, second: TEH, rule: "idgham-mutajanisayn", poemLines: [283],
    applies: (reading, first, second) => {
      if (first.word !== second.word) return false;
      const bases = reading.items.flatMap((item) => item.kind === "consonant" && item.origin.word === first.word && item.origin.letter < first.letter ? [item.base] : []);
      return bases.at(-1) === KHAH;
    } },
];
