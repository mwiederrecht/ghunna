import type { Transmitter } from "./cross-hamzas.js";
import { consonants, lexicalWord } from "./pronouns.js";
import { SELECTED_USUL } from "./selected-usul.js";

const entries = new Map(SELECTED_USUL.map(entry => [entry.id, entry]));

/** On an underlying lexical word. The caller supplies feminine singular
 * membership from the common open-ta rule after applying the farsh
 * (a word read as a sound feminine plural must retain its ta).
 * Interrogative mā is apocopated even after a conjunction. Taysīr 1:61
 * includes fa-lima and fa-bima. An ordinary lam of negation is sakin.
 * 794 applies wherever the indefinite noun occurs (Taysīr 1:132),
 * including al-Zumar beyond the examples listed by al-Wāfī. */
export function lexicalStop(reader: Transmitter, word: string, feminineOpenTa = false) {
  const key = lexicalWord(word);
  const stem = consonants(key);
  function stop(id: string) {
    const entry = entries.get(id)!;
    return { id, lines: entry.lines, ways: entry[reader] };
  }
  if (/^(?:[وف]َ)?(?:فِيمَ|مِمَّ|عَمَّ|لِمَ|بِمَ)$/u.test(key)) return stop("interrogative-ma-stop");
  if (/^(?:هَاد|وَال|وَاق|بَاق)[ٍٖ]$/u.test(word.replace(/[ـۖ-ۜ]/gu,""))) return stop("hadin-walin-waqin-baqin-stop");
  if (stem === "هيهت" || stem === "هيهات") return stop("hayhat-stop");
  if (stem === "يأبت" || stem === "ياأبت") return stop("ya-abat-stop");
  if (/^(?:[وف]?ٱللت|[وف]?ٱللات|[وف]?مرضات|[وف]?ذات|ولات)$/u.test(stem)) return stop("lat-mardat-dhat-walat");
  if (feminineOpenTa && stem.endsWith("ت")) return stop("feminine-open-ta-stop");
}

/** Wāfī 168–170, 176 and 370–373. Al-Budūr, al-Baqara at bi-mā
 * unzila, gives the stop lengths for a reader with four in connection.
 * A final established hamza retains the original cause. Rawm preserves
 * the connected length. Apply to a final consonant bearing its own vowel,
 * after excluding the endings in 373–375. */
export function stoppedMadd(cause: "muttasil" | "arid", final: "fath" | "kasr" | "damm") {
  const counts = cause === "muttasil" ? [4, 6] : [6, 4, 2];
  return {
    lines: [168, 169, 170, 176, 370, 371, 372, 373],
    sukun: counts,
    rawm: final === "fath" ? [] : [cause === "muttasil" ? 4 : 2],
    ishmam: final === "damm" ? counts : [],
  };
}
