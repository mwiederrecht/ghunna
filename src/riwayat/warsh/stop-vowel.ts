import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, HAMZAT_WASL, HEH, MEEM, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import { isSakin, type Letter, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

// Unambiguous pronominal examples and related forms named in al-Wāfī on
// Shāṭibiyyah 374–375. Other hāʾ words require morphological review.
const KNOWN_HA = new Set(["له", "به", "ربه", "قلبه", "زوجه", "قتلوه", "صلبوه", "نسوه", "شروه", "وشروه", "تخشاه", "تخشيه", "فيه", "اخيه", "عليه", "لوالديه", "اجتباه", "اجتبه", "منه", "لدنه", "فليصمه", "ليصمه", "يعلمه"]);
export type HaStopApproach = "restricted" | "allow-all";

/** The written ṣilah letter after a hāʾ drops at the stop. */
export function originalStopLetter(word: Word): Letter | undefined {
  const last = word.letters.at(-1), before = word.letters.at(-2);
  return last && [SMALL_WAW, SMALL_YEH].includes(last.base) && before?.base === HEH ? before : last;
}

export function pronominalHaStop(word: Word): { letter: Letter; vowel: "damma" | "kasra"; restricted: boolean } | null {
  const letter = originalStopLetter(word);
  if (!letter || letter.base !== HEH || !KNOWN_HA.has(tanwinSkeleton(word)) || (letter.vowel !== "damma" && letter.vowel !== "kasra")) return null;
  const i = word.letters.indexOf(letter), before = word.letters[i - 1];
  if (!before) return null;
  const restricted = before.vowel === "damma" || before.vowel === "kasra" ||
    ([WAW, YEH].includes(before.base) && isSakin(before));
  return { letter, vowel: letter.vowel, restricted };
}

/** Conservative identification of an original final ḍammah/kasrah. */
export function originalStopVowel(word: Word, haApproach: HaStopApproach = "restricted"): "damma" | "kasra" | null {
  const h = pronominalHaStop(word);
  if (h) return h.restricted && haApproach === "restricted" ? null : h.vowel;
  const last = word.letters.at(-1);
  if (!last || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, WAW, YEH, SMALL_WAW, SMALL_YEH, HEH, TEH_MARBUTA].includes(last.base)) return null;
  const skeleton = tanwinSkeleton(word);
  if (/^(?:و|ف)?(?:قل|من|عن|بل|قد|هل|اذ|ان|يكن)$/u.test(skeleton) || /(?:يوماذ|حيناذ)$/u.test(skeleton)) return null;
  // Al-Wāfī on 373 names falyanẓur before al-insān as a junction
  // vowel: the imperative's final rāʾ is intrinsically sākin.
  if (/^(?:و)?فلينظر$/u.test(skeleton)) return null;
  if (last.base === MEEM && /(?:هم|كم|تم)$/u.test(skeleton)) return null;
  if (last.vowel === "damma" || last.tanwin === "damm") return "damma";
  if (last.vowel === "kasra" || last.tanwin === "kasr") return "kasra";
  return null;
}

/** Establish only endings backed by lexical evidence or an aligned word;
 * a vowel that may have arisen at a junction remains flagged. */
export function stopVowelConfidence(word: Word, source?: Word, next?: Word): "certain" | "flagged" {
  if (pronominalHaStop(word) || /^(?:و|ف|ب|ل)?(?:الحمد|رب|الرحيم)$/u.test(tanwinSkeleton(word))) return "certain";
  const last=word.letters.at(-1), original=source?.letters.at(-1);
  // An explicit ḍamm/kasr tanwīn is a grammatical ending, not a junction
  // vowel. Require the same aligned word and tanwīn in the independent text.
  if (last && original && (last.tanwin === "damm" || last.tanwin === "kasr") &&
      last.tanwin === original.tanwin && tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  // A matching vowel in both texts is not by itself enough: before an
  // initial alif it could be a passing junction vowel. Away from that
  // junction, the matching last consonant and vowel establish this subset.
  const first = next?.letters[0];
  if (last && original && first && first.base !== ALEF && first.base !== HAMZAT_WASL && !HAMZA_FAMILY.has(first.base) &&
      last.base === original.base && last.shadda === original.shadda &&
      (last.vowel === "damma" || last.vowel === "kasra") && last.vowel === original.vowel &&
      tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  return "flagged";
}
