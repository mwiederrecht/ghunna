import { AIN, ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HEH, JEEM, MEEM, NOON, REH, SAD, SEEN, TAH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";
import { hafsSilentCarrier } from "./hafs-silence.js";
import { waslVerbVowel } from "./wasl-verb-vowel.js";

/** Recitation data, applied without consulting printed outcome marks. */
export interface ReadingExceptions {
  softenedHamza(word: readonly ReadingPosition[], index: number): boolean;
  inclinedVowel(word: readonly ReadingPosition[], index: number): boolean;
  waslVerbVowel?(word: readonly ReadingPosition[]): "damma" | "kasra" | undefined;
  silentCarrier?(word: readonly ReadingPosition[], index: number, context?: { readonly words: readonly (readonly ReadingPosition[])[]; readonly wordIndex: number }): "always" | "wasl" | undefined;
  consonantSubstitution?(word: readonly ReadingPosition[], index: number): number | undefined;
  /** A final moving wāw after ḍammah is a long ū at a stop, as the yāʾ of
   * hiya is a long ī there. Not yet given to every profile. */
  readonly longWawAtStop?: boolean;
  taamanna?(word: readonly ReadingPosition[], index: number): boolean;
}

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
  waslVerbVowel,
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
  taamanna: isTaamanna,
};

export function isTaamanna(word: readonly ReadingPosition[], index: number): boolean {
  return index === 3 && word.length === 5 && word[0]?.base === TEH &&
    !!word[1] && HAMZA_FAMILY.has(word[1]!.base) && word[2]?.base === MEEM && word[3]?.base === NOON &&
    word[3]?.shadda === true && word[4]?.base === ALEF;
}
