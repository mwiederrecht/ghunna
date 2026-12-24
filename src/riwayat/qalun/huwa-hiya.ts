import { ALEF_MAKSURA, FEH, HEH, LAM, MEEM, THEH, WAW, YEH } from "../../chars.js";
import type { WordFamily } from "../common/word-reader.js";

/** Al-Wāfī on 449–450: the hāʾ of huwa and hiya is sākin after wāw, fāʾ
 * and lām, and Qālūn alone with al-Kisāʾī also reads thumma hwa so (one
 * place, al-Qaṣaṣ). A fresh start on that word restores its ḍammah. */
export const QALUN_HUWA_HIYA: WordFamily = {
  entry: { everywhere: "huwa-hiya", parameter: "fixed", readings: [{ name: "sukūn on hāʾ", option: "sukun" }], poemLines: [449, 450] },
  edits: (target, source, { start, previousWord }) => {
    const prefixed = target.length === 3 && [WAW, FEH, LAM].includes(target[0]!.base) && target[1]?.base === HEH &&
      [WAW, YEH].includes(target[2]?.base ?? -1);
    const thumma = target.length === 2 && target[0]?.base === HEH && target[1]?.base === WAW &&
      previousWord?.length === 2 && previousWord[0]?.base === THEH && previousWord[1]?.base === MEEM;
    if (!prefixed && !thumma || target.length !== source.letters.length) return undefined;
    const seat = (base: number | undefined) => base === ALEF_MAKSURA ? YEH : base;
    if (target.some((p, i) => seat(p.base) !== seat(source.letters[i]?.base))) return undefined;
    const index = prefixed ? 1 : 0;
    return source.letters[index]?.vowel === (target[index + 1]?.base === WAW ? "damma" : "kasra") ? [{ index, vowel: thumma && start ? "damma" : null }] : undefined;
  },
};
