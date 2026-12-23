import { HAFS_READING_EXCEPTIONS, type ReadingExceptions } from "../common/reading-exceptions.js";

/** Qālūn shares the established waṣl-verb stem classifier, but not Ḥafṣ's
 * word-specific imālah, softened hamzah or consonant substitutions. */
export const QALUN_READING_EXCEPTIONS: ReadingExceptions = {
  softenedHamza: () => false,
  inclinedVowel: () => false,
  ...(HAFS_READING_EXCEPTIONS.waslVerbVowel ? { waslVerbVowel: HAFS_READING_EXCEPTIONS.waslVerbVowel } : {}),
};
