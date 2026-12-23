import { AIN, ALEF, ALEF_MAKSURA, BEH, DAD, DAGGER_ALIF, DAL, FEH, GHAIN, HAH, HAMZA_FAMILY, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, TEH_MARBUTA, THAL, THEH, WAW, WAW_HAMZA, YEH, YEH_HAMZA, ZAH, ZAIN } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";
import { hafsSilentCarrier } from "./hafs-silence.js";

/** Recitation data, applied without consulting printed outcome marks. */
export interface ReadingExceptions {
  softenedHamza(word: readonly ReadingPosition[], index: number): boolean;
  inclinedVowel(word: readonly ReadingPosition[], index: number): boolean;
  waslVerbVowel?(word: readonly ReadingPosition[]): "damma" | "kasra" | undefined;
  silentCarrier?(word: readonly ReadingPosition[], index: number, context?: { readonly words: readonly (readonly ReadingPosition[])[]; readonly wordIndex: number }): "always" | "wasl" | undefined;
  consonantSubstitution?(word: readonly ReadingPosition[], index: number): number | undefined;
  taamanna?(word: readonly ReadingPosition[], index: number): boolean;
}

// Al-Wāfī at Shāṭibiyyah 495–498 discusses the original/temporary ḍammah
// distinction and the first six stems. Other identified corpus stems follow;
// more verbs need morphological identification before this table is complete.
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
/** Ḥafṣ: Shāṭibiyyah 185; the spelling of the imālah word is described in
 * the project's Tanzil specification. Match vocalized lexical identity, not
 * the mushaf's tashīl or imālah sign. */
export const HAFS_READING_EXCEPTIONS: ReadingExceptions = {
  silentCarrier: hafsSilentCarrier,
  softenedHamza: (word, index) => index === 1 && !!word[0] && HAMZA_FAMILY.has(word[0]!.base) &&
    word[1]?.base === ALEF && word[2]?.base === AIN && word[3]?.base === JEEM &&
    word[4]?.base === MEEM && [YEH, ALEF_MAKSURA].includes(word[5]?.base ?? -1) && word[5]?.tanwin === "damm",
  inclinedVowel: (word, index) => index === 2 && word.length === 7 && word[0]?.base === MEEM &&
    word[1]?.base === JEEM && word[2]?.base === REH && word[3]?.base === ALEF_MAKSURA &&
    word[4]?.base === DAGGER_ALIF && word[5]?.base === HEH && word[6]?.base === ALEF,
  waslVerbVowel: (word) => TEMPORARY_DAMMA_STEMS.some((stem) => startsWithStem(word, stem)) ? "kasra" :
    ORIGINAL_DAMMA_STEMS.some((stem) => startsWithStem(word, stem)) ? "damma" : undefined,
  // Shāṭibiyyah 514–515 and al-Wāfī: Ḥafṣ reads sīn at these two words.
  consonantSubstitution: (word, index) => {
    const offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
    const w = word.slice(offset);
    if (index === offset + 2 && w.length === 4 && w[0]?.base === YEH && w[0]?.vowel === "fatha" &&
        w[1]?.base === BEH && w[2]?.base === SAD && w[2]?.vowel === "damma" && w[3]?.base === TAH) return SEEN;
    if (index === offset + 1 && w.length === 4 && w[0]?.base === BEH && w[0]?.vowel === "fatha" &&
        w[1]?.base === SAD && !w[1]?.vowel && w[2]?.base === TAH && w[3]?.base === TEH_MARBUTA && w[3]?.tanwin === "fath") return SEEN;
    return undefined;
  },
  taamanna: (word, index) => index === 3 && word.length === 5 && word[0]?.base === TEH &&
    !!word[1] && HAMZA_FAMILY.has(word[1]!.base) && word[2]?.base === MEEM && word[3]?.base === NOON &&
    word[3]?.shadda === true && word[4]?.base === ALEF,
};
