import type { Transmitter } from "./great-idgham.js";

/** Morphological and lexical classification supplied by the reading layer.
 * `ordinary` asserts that no listed exception applies. The two grammatical
 * classes apply only where this hamza's sukun marks the jussive or imperative,
 * not to every sakin hamza occurring in a verb of that mood. */
export type SakinHamzaClass = "ordinary" | "jussive-final-sukun" | "imperative-final-sukun" | "tuwi" | "riyan" | "musada" | "barikum";
export interface SakinHamzaInput {
  transmitter: Transmitter;
  /** The resolved hamza before applying a stop, not a sukūn introduced
   * only by stopping. See al-Budūr on Sabaʾ in al-Naml. */
  hamzaIsSakin: boolean;
  precedingVowel: "a" | "i" | "u";
  classification: SakinHamzaClass;
  /** The second of two hamzas in a single word is a separate general rule. */
  secondOfTwoHamzasInOneWord: boolean;
}

/** Apply the original-sukūn rule before the stop makes a moving hamza
 * silent. Al-Budūr al-Zāhirah vol. 1 p. 235 explicitly retains al-Sūsī's
 * hamza in Sabaʾ at a stop because its sukūn is not original. */
export function sakinHamzaAtStop(input: Omit<SakinHamzaInput, "hamzaIsSakin"> & {
  hamzaBeforeStop: "sukun" | "a" | "i" | "u";
}): SakinHamzaResult {
  if (input.hamzaBeforeStop !== "sukun") return { treatment: "retain", lines: [216, 217] };
  const result = sakinHamza({ transmitter: input.transmitter, hamzaIsSakin: true, precedingVowel: input.precedingVowel,
    classification: input.classification, secondOfTwoHamzasInOneWord: input.secondOfTwoHamzasInOneWord });
  return result.treatment === "not-applicable" ? { treatment: "retain", lines: result.lines } : result;
}
export type SakinHamzaResult =
  | { treatment: "not-applicable"; lines: readonly number[] }
  | { treatment: "retain"; lines: readonly number[] }
  | { treatment: "replace"; replacement: "alif" | "ya" | "waw"; lines: readonly number[] };

/** Al-Wāfī on 216–221 and 225. Does not derive morphology from the script. */
export function sakinHamza(input: SakinHamzaInput): SakinHamzaResult {
  if (!input.hamzaIsSakin) return { treatment: "not-applicable", lines: [216] };
  const replacement = input.precedingVowel === "a" ? "alif" : input.precedingVowel === "i" ? "ya" : "waw";
  if (input.secondOfTwoHamzasInOneWord) return { treatment: "replace", replacement, lines: [225] };
  if (input.transmitter !== "susi") return { treatment: "not-applicable", lines: [216] };
  switch (input.classification) {
    case "jussive-final-sukun": return { treatment: "retain", lines: [216, 217] };
    case "imperative-final-sukun": return { treatment: "retain", lines: [218] };
    case "tuwi": case "riyan": return { treatment: "retain", lines: [219] };
    case "musada": return { treatment: "retain", lines: [220] };
    case "barikum": return { treatment: "retain", lines: [221] };
    case "ordinary": return { treatment: "replace", replacement, lines: [216] };
  }
}

/** A root-initial sākin hamza immediately after hamzat al-waṣl, such as
 * liqāʾanā iʾti or thumma iʾtū. At a fresh start the sounded waṣl vowel
 * governs the replacement for both transmitters; in continuation waṣl is
 * elided and the actual preceding vowel governs al-Sūsī's replacement.
 * The caller must resolve any vowel inserted to join two sukūns first.
 * Al-Wāfī on 214–217 and 225; al-Budūr al-Zāhirah vol. 1, Yūnus 10:15. */
export function waslInitialSakinHamza(input: {
  transmitter: Transmitter;
  boundary: "fresh-start" | "connected";
  audiblePrecedingVowel: "a" | "i" | "u";
}): SakinHamzaResult {
  return sakinHamza({
    transmitter: input.transmitter,
    hamzaIsSakin: true,
    precedingVowel: input.audiblePrecedingVowel,
    classification: "ordinary",
    secondOfTwoHamzasInOneWord: input.boundary === "fresh-start",
  });
}

/** Exception families and their counts as explicitly enumerated in al-Wāfī.
 * These are not a lookup by spelling: morphology still has to be resolved. */
export const SAKIN_HAMZA_EXCEPTION_FAMILIES = [
  { family: "tasu", classification: "jussive-final-sukun", occurrences: 3, lines: [216, 217] },
  { family: "nasha", classification: "jussive-final-sukun", occurrences: 3, lines: [216, 217] },
  { family: "yasha", classification: "jussive-final-sukun", occurrences: 10, lines: [216, 217] },
  { family: "yuhayyi", classification: "jussive-final-sukun", occurrences: 1, lines: [216, 217] },
  { family: "nansaha", classification: "jussive-final-sukun", occurrences: 1, lines: [216, 217] },
  { family: "yunabba", classification: "jussive-final-sukun", occurrences: 1, lines: [216, 217] },
  { family: "hayyi", classification: "imperative-final-sukun", occurrences: 1, lines: [218] },
  { family: "anbihum", classification: "imperative-final-sukun", occurrences: 1, lines: [218] },
  { family: "nabbina", classification: "imperative-final-sukun", occurrences: 1, lines: [218] },
  { family: "nabbi-ibadi", classification: "imperative-final-sukun", occurrences: 1, lines: [218] },
  { family: "nabbihum", classification: "imperative-final-sukun", occurrences: 2, lines: [218] },
  { family: "arjih", classification: "imperative-final-sukun", occurrences: 2, lines: [218] },
  { family: "iqra", classification: "imperative-final-sukun", occurrences: 3, lines: [218] },
  { family: "tuwi", classification: "tuwi", occurrences: 2, lines: [219] },
  { family: "riyan", classification: "riyan", occurrences: 1, lines: [219] },
  { family: "musada", classification: "musada", occurrences: 2, lines: [220] },
  { family: "barikum", classification: "barikum", occurrences: 2, lines: [221] },
] as const satisfies readonly { family: string; classification: SakinHamzaClass; occurrences: number; lines: readonly number[] }[];

/** Al-Wāfī 216–221. Use the lexical form before replacement, all seats
 * represented by ء. Only the indicated radical is excepted. The two
 * instances of يشأ before waṣl have a helping kasra in continuation.
 * Supply the underlying sukūn before that helping vowel or a stop.
 * This prevents moving homographs such as nabbaʾanā from inheriting
 * the treatment of the imperative nabbiʾnā. */
export function hamzaException(key: string, index: number, surah: number, underlyingSukun: boolean) {
  if (!underlyingSukun || key[index] !== "ء" || key.lastIndexOf("ء") !== index) return undefined;
  const family =
    /^تسء(?:هم|كم)$/u.test(key) ? "tasu" :
    key === "نشء" ? "nasha" :
    key === "يشء" ? "yasha" :
    key === "ويهيء" ? "yuhayyi" :
    key === "ننسءها" ? "nansaha" :
    key === "ينبء" ? "yunabba" :
    key === "وهيء" ? "hayyi" :
    key === "ءنبءهم" ? "anbihum" :
    key === "نبءنا" ? "nabbina" :
    key === "نبء" && surah === 15 ? "nabbi-ibadi" :
    /^و?نبءهم$/u.test(key) ? "nabbihum" :
    key === "ءرجءه" ? "arjih" :
    key === "اقرء" ? "iqra" :
    /^(?:وتءوي|تءويه)$/u.test(key) ? "tuwi" :
    key === "ورءيا" && surah === 19 ? "riyan" :
    /^مءصد[ةت]$/u.test(key) ? "musada" :
    key === "بارءكم" ? "barikum" : undefined;
  return SAKIN_HAMZA_EXCEPTION_FAMILIES.find(x => x.family === family);
}
