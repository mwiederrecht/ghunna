import { AIN, BEH, DAD, DAL, FEH, GHAIN, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, WAW, WAW_HAMZA, YEH_HAMZA, ZAH, ZAIN } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

// Al-Wāfī on 495–498 distinguishes original from temporary ḍammah. The
// explicitly identified stems below are shared lexical data, not print marks.
const ORIGINAL_DAMMA_STEMS = [
  [DAL, AIN, WAW], [NOON, QAF, SAD], [KHAH, REH, JEEM],
  [AIN, BEH, DAL], [NOON, ZAH, REH], [SEEN, TEH, HEH],
  [DAD, TAH, REH], [QAF, TEH, LAM], [DAL, KHAH, LAM],
  [THAL, KAF, REH], [SEEN, JEEM, DAL], [DAL, AIN], [WAW_HAMZA, TEH, MEEM],
  [SEEN, TEH, DAD], [SEEN, KAF, NOON], [NOON, SAD, REH], [HAH, KAF, MEEM],
  [MEEM, KAF, THEH], [SHEEN, KAF, REH], [QAF, NOON, TEH], [SEEN, TEH, HAH],
  [KHAH, LAM, FEH], [QAF, AIN, DAL], [JEEM, TEH, THEH], [NOON, FEH, KHAH],
  [SHEEN, DAL, DAL], [SEEN, LAM, KAF], [TEH, LAM], [BEH, TEH, LAM],
  [HAH, SHEEN, REH], [REH, KAF, DAD],
  [SEEN, TEH, JEEM], [NOON, SHEEN, ZAIN], [KAF, FEH, REH], [GHAIN, DAL, WAW],
] as const;
const TEMPORARY_DAMMA_STEMS = [[MEEM, SHEEN, WAW], [QAF, DAD, WAW], [TEH, QAF, WAW], [YEH_HAMZA, TEH, WAW]] as const;
const startsWithStem = (word: readonly ReadingPosition[], stem: readonly number[]) =>
  stem.every((base, i) => word[i + 1]?.base === base);

/** Return undefined when the original vowel has not yet been established. */
export function waslVerbVowel(word: readonly ReadingPosition[]): "damma" | "kasra" | undefined {
  return TEMPORARY_DAMMA_STEMS.some((stem) => startsWithStem(word, stem)) ? "kasra" :
    ORIGINAL_DAMMA_STEMS.some((stem) => startsWithStem(word, stem)) ? "damma" : undefined;
}
