import { isTaamanna, type ReadingExceptions } from "../common/reading-exceptions.js";
import { waslVerbVowel } from "../common/wasl-verb-vowel.js";

/** Qālūn shares the established waṣl-verb stem classifier, but not Ḥafṣ's
 * word-specific imālah, softened hamzah or consonant substitutions. */
export const QALUN_READING_EXCEPTIONS: ReadingExceptions = {
  softenedHamza: () => false,
  inclinedVowel: () => false,
  waslVerbVowel,
  taamanna: isTaamanna,
};
