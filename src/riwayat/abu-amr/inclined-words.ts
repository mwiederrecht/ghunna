import { inclination, type InclinationCase, type InclinationResult } from "./inclination.js";
import type { Transmitter } from "./word-readings.js";

/** Which rule of inclination a word falls under (291 to 338, 546, 646 to
 * 649). The word is given as `sounds` writes it, with every alif straight. */
export interface WordInContext {
  readonly word: string;
  /** The word is written with ya for the alif in question (296). This tells
   * anna, "how", from anna, "that we", and narrows the words after ra. */
  readonly alifWrittenYa: boolean;
  readonly surah: number;
  readonly ayah: number;
  /** The word before, where one place differs from another (17:72). */
  readonly previous?: string;
  /** The last word of a verse in the count of the edition (6,217 verses). */
  readonly verseHead: boolean;
}
export interface InclinedWord {
  readonly case: InclinationCase;
  /** Index in the word of the alif, or of its sound when it drops. */
  readonly alif: number;
  readonly attachedPronoun: boolean;
  readonly afterRa: boolean;
  /** The alif drops before tanwin in connection and is heard at a stop. */
  readonly tanwin: boolean;
}

/** The eleven surahs whose verse ends are inclined (306 to 308). */
export const INCLINED_VERSE_END_SURAHS: readonly number[] = [20, 53, 70, 75, 79, 80, 87, 91, 92, 93, 96];

/** The words on the measures fu'la, fa'la and fi'la, as al-Wafi lists them
 * on 316 and 317, without the article. */
export const FULA_WORDS = {
  damma: ["mūsā", "ʾunṯā", "dunyā", "qurbā", "wusṭā", "quṣwā", "ʿuzzā", "wuṯqā", "ḥusnā", "ʾūlā", "suflā", "ʿulyā", "ruʾyā", "rūyā",
    "ṭūbā", "muṯlā", "sūʾā", "zulfā", "suqyā", "rujʿā", "ʿuqbā"],
  fatha: ["salwā", "mawtā", "taqwā", "najwā", "qatlā", "marḍā", "daʿwā", "šattā", "ṣarʿā", "ṭaġwā", "yaḥyā"],
  kasra: ["sīmā", "ʾiḥdā", "ḍīzā", "ʿīsā"],
} as const;
const FULA = new RegExp(`^(?:yā|wa|fa|ka|bi|la|li|ʾa)*(?:lʾ|l)?(?:(.)(?=\\1))?(${Object.values(FULA_WORDS).flat().map(w => w.replace(/^lʾ/u, "")).join("|")})(hum|humā|kum|hunna|hā|ka|ya)?$`, "u");
const PRONOUN = "(?:h[ui]m?[iuā]?|hū|hī|hu|hi|humā|himā|hunna|hinna|hā|ka|kum|kumu|kahum|nā|nī|niya|ya)";
const AFTER_RA = new RegExp(`rā(${PRONOUN})?$`, "u");
/** An alif before a final ra with the kasra of declension (321, 322). */
const BEFORE_RA = /ārin?(?:h[iā]|him[iāu]?|himā|hinna|hā|ka|ki|kum|kumu|nā)?$/u;
/** 324, 325, 328, 329: a kasra that is not of the declension, or a ra that is
 * not the last radical, or words named for other readers only. */
const NOT_BEFORE_RA = /^(?:wa)?(?:ljāri|ljawāri|ljawārī|tumāri|ʾanṣārī|bāriʾ.*|jabbārīna)$/u;

export function inclinedWord({ word, alifWrittenYa, surah, ayah, verseHead, previous }: WordInContext): InclinedWord | undefined {
  const found = (c: InclinationCase, alif: number, attachedPronoun = false, tanwin = false): InclinedWord =>
    ({ case: c, alif, attachedPronoun, afterRa: word[alif - 1] === "r", tanwin });
  const last = word.lastIndexOf("ā");
  let m: RegExpExecArray | null;
  if ((m = /^(?:wa|fa)?raʾā(ka|hu|hā)?$/u.exec(word))) return found("raa", word.indexOf("ā"), !!m[1]);
  if (/ttawrāt/u.test(word)) return found("tawrat", word.indexOf("ā"));
  if (/kāfirīna$/u.test(word)) return found("kafirina", word.indexOf("ā"));
  if (/lnnāsi$/u.test(word)) return found("genitive-al-nas", last);
  if (surah === 9 && word === "hārin") return found("harin", last);
  if (word === "ʾaʿmā" && surah === 17 && ayah === 72) return found(previous === "hāḏihī" ? "ama-isra-first" : "ama-isra-second", last);
  if (word === "yābušrāya") return found("bushraya", last);
  // The alif of tatran takes the place of tanwin, or it belongs to the word (337, 338, 905).
  if (word === "tatran") return found("tatra", word.length - 2, false, true);
  if (word === "kiltā") return found("kilta", last);
  // Words such as quran and muftaran, and the verse ends hudan and suwan (309, 337).
  if (alifWrittenYa && /an$/u.test(word)) {
    if (/ran$/u.test(word)) return found("eligible-final-alif-after-ra", word.length - 2, false, true);
    return verseHead && INCLINED_VERSE_END_SURAHS.includes(surah) ? found("eleven-surah-verse-end", word.length - 2, false, true) : undefined;
  }
  if (alifWrittenYa && (m = AFTER_RA.exec(word)))
    return found(/ʾadrā/u.test(word) ? "adra" : "eligible-final-alif-after-ra", m.index + 1, !!m[1]);
  if (!NOT_BEFORE_RA.test(word) && (m = BEFORE_RA.exec(word))) return found("alif-before-final-kasra-ra", m.index);
  // The verb of al-Anfal 42, "and may live", is not the name Yahya.
  if (!(surah === 8 && /yaḥyā$/u.test(word)) && (m = FULA.exec(word))) return found("feminine-fula", word.length - (m[3]?.length ?? 0) - 1, !!m[3]);
  if (alifWrittenYa && /^(?:(?:wa|fa)?ʾannā|yāwaylatā|yāḥasratā|yāʾasafā)$/u.test(word)) return found("duri-four-words", last);
  if (verseHead && INCLINED_VERSE_END_SURAHS.includes(surah)) {
    if ((m = /ā(?=hā$)/u.exec(word))) return found("eleven-surah-verse-end", m.index, true);
    if (/ā$/u.test(word) && (alifWrittenYa || !/(?:hā|humā)$/u.test(word))) return found("eleven-surah-verse-end", last);
  }
  return undefined;
}

/** The joined or stopped reading of the word, or undefined where every alif
 * is straight for both transmitters. */
export function inclinedReading(context: WordInContext, transmitter: Transmitter,
  following: "moving" | "sakin" | "stop", followingIsJalala = false): { word: InclinedWord; reading: InclinationResult } | undefined {
  const word = inclinedWord(context);
  if (!word) return undefined;
  return { word, reading: inclination({
    transmitter, lexicalCase: word.case, connected: following !== "stop", following: following === "sakin" ? "sakin" : "moving",
    alifAfterRa: word.afterRa, alifIsTanwinReplacement: false, followingIsJalala, alifFollowedByAttachedPronoun: word.attachedPronoun,
    alifFollowedByTanwin: word.tanwin,
  }) };
}
