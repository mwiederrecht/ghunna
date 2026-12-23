import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HAMZAT_WASL, HEH, KAF, LAM, MEEM, NOON, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { Letter, Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { WASL_PLURAL_FORMS } from "./wasl-plural-lexicon.js";

// Unambiguous pronominal examples and related forms named in al-Wāfī on
// Shāṭibiyyah 374–375. Other hāʾ words require morphological review.
const KNOWN_HA = new Set(["له", "به", "ربه", "قلبه", "زوجه", "قتلوه", "صلبوه", "نسوه", "شروه", "تخشاه", "تخشيه", "يحرفونه", "عقلوه", "فيه", "اخيه", "عليه", "اليه", "لوالديه", "اجتباه", "اجتبه", "هداه", "منه", "عنه", "عنده", "لديه", "بعده", "قبله", "دونه", "معه", "بينه", "امامه", "فوقه", "تحته", "خلفه", "غيره", "كله", "بعضه", "وجهه", "يديه", "لدنه", "فليصمه", "ليصمه", "يعلمه", "تخلفه", "نفسه", "القيه", "القه", "اهلكته", "اهله", "اماته", "اقبره", "اسمه", "حوله", "مثله", "ميثاقه", "ميثقه"]);
// These final hāʾs are part of the word, not feminine hāʾ or hāʾ al-sakt.
const LEXICAL_HA = new Set(["الله", "والله", "فالله", "بالله", "تالله", "لله", "ولله", "فلله", "فواكه", "وجوه", "الوجوه", "بالوجوه"]);
const lexicalLaghw = (key: string) => /^(?:و|ف)?(?:اللغو|باللغو|للغو)$/u.test(key);
const hasSourceArticle = (word: Word) => word.letters.some((letter, i) =>
  letter.base === HAMZAT_WASL && word.letters[i + 1]?.base === LAM &&
  word.letters.slice(0, i).every(prefix => [WAW, FEH, BEH, KAF, LAM].includes(prefix.base)));
const lexicalHa = (word: Word) => {
  const key = tanwinSkeleton(word), l = word.letters;
  return LEXICAL_HA.has(key) || (/^[وف]/u.test(key) && LEXICAL_HA.has(key.slice(1))) ||
    (key === "نفقه" && l.length === 4 && l[0]?.vowel === "fatha" &&
    !!l[1] && !l[1].vowel && !l[1].tanwin && !l[1].shadda && l[2]?.vowel === "fatha");
};
export type HaStopApproach = "restricted" | "allow-all";

/** The written ṣilah letter after a hāʾ drops at the stop. */
export function originalStopLetter(word: Word, dropAddedYa = false): Letter | undefined {
  const last = word.letters.at(-1), before = word.letters.at(-2);
  return last && (([SMALL_WAW, SMALL_YEH].includes(last.base) && before?.base === HEH) ||
    (dropAddedYa && last.base === SMALL_YEH)) ? before : last;
}

export function pronominalHaStop(word: Word): { letter: Letter; vowel: "damma" | "kasra"; restricted: boolean } | null {
  const letter = originalStopLetter(word);
  const key = tanwinSkeleton(word);
  const at = letter ? word.letters.indexOf(letter) : -1;
  const before = at >= 0 ? word.letters[at - 1] : undefined;
  const beforeWaw = at >= 0 ? word.letters[at - 2] : undefined;
  const beforeMim = at >= 0 ? word.letters[at - 3] : undefined;
  const inna = /^(?:و|ف)?انه$/u.test(key) && before?.base === NOON && !!before.shadda;
  // The independently sourced plural-verb lexicon has the uninflected
  // -ū + separator-alif form. On attachment of hāʾ the separator is absent.
  // This identifies the object suffix without consulting ṣilah marks.
  const stem = key.endsWith("وه") ? `${key.slice(0, -1)}ا` : "";
  const pluralVerb = before?.base === WAW && !before.vowel && !before.tanwin && !before.shadda &&
    beforeWaw?.vowel === "damma" && (WASL_PLURAL_FORMS.has(stem) ||
      (/^[وف]/u.test(stem) && WASL_PLURAL_FORMS.has(stem.slice(1))));
  // In -tumūhu / -kumūhu the plural addressee suffix is followed by the
  // singular object hāʾ; al-Ghayth discusses dakhaltumūhu at its hāʾ chapter.
  const compoundSuffix = /(?:تموه|كموه)$/u.test(key) && before?.base === WAW &&
    !before.vowel && !before.tanwin && !before.shadda && beforeWaw?.base === MEEM && beforeWaw.vowel === "damma" &&
    !!beforeMim && [TEH, KAF].includes(beforeMim.base) && beforeMim.vowel === "damma";
  // -nāhu: the first-person plural suffix precedes the singular object
  // hāʾ, as in anzalnāhu (al-Ghayth, Sūrat al-Qadr).
  const naSuffix = !!before && [ALEF, DAGGER_ALIF].includes(before.base) &&
    !before.vowel && !before.tanwin && beforeWaw?.base === NOON && beforeWaw.vowel === "fatha";
  const known = inna || pluralVerb || compoundSuffix || naSuffix || KNOWN_HA.has(key) || (/^[وف]/u.test(key) && KNOWN_HA.has(key.slice(1)));
  if (!letter || letter.base !== HEH || !known || (letter.vowel !== "damma" && letter.vowel !== "kasra")) return null;
  if (!before) return null;
  const restricted = before.vowel === "damma" || before.vowel === "kasra" ||
    ([WAW, YEH].includes(before.base) && (before.sukun || (!before.vowel && !before.tanwin && !before.shadda)));
  return { letter, vowel: letter.vowel, restricted };
}

/** Conservative identification of an original final ḍammah/kasrah. */
export function originalStopVowel(word: Word, haApproach: HaStopApproach = "restricted", dropAddedYa = false): "damma" | "kasra" | null {
  const h = pronominalHaStop(word);
  if (h) return h.restricted && haApproach === "restricted" ? null : h.vowel;
  const last = originalStopLetter(word, dropAddedYa);
  const skeleton = tanwinSkeleton(word);
  if (!last || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, TEH_MARBUTA].includes(last.base) ||
      (last.base === HEH && !lexicalHa(word)) ||
      ([WAW, YEH].includes(last.base) && !last.shadda && !last.tanwin && !lexicalLaghw(skeleton))) return null;
  if (/^(?:و|ف)?(?:قل|من|عن|بل|قد|هل|اذ|ان|يكن)$/u.test(skeleton) || /(?:يوماذ|حيناذ)$/u.test(skeleton)) return null;
  // Wāfī on 355–357 and 373 explicitly names these imperatives: their
  // final kasrah before waṣl is introduced only to resolve the junction.
  if (last.vowel === "kasra" && /^(?:و|ف)?(?:انذر|اذكر|انحر|ليحذر|لينظر)$/u.test(skeleton)) return null;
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
export function stopVowelConfidence(word: Word, source?: Word, next?: Word, dropAddedYa = false): "certain" | "flagged" {
  if (pronominalHaStop(word) || lexicalHa(word) || /^(?:و|ف|ب|ل)?(?:الحمد|رب|الرحيم)$/u.test(tanwinSkeleton(word))) return "certain";
  const last=originalStopLetter(word, dropAddedYa), original=source?.letters.at(-1);
  if (last?.base === WAW && lexicalLaghw(tanwinSkeleton(word)) && (last.vowel === "damma" || last.vowel === "kasra")) return "certain";
  // Both are declinable nouns. The latter is Nāfiʿ's specifically named
  // hamzah-to-yāʾ reading, not a junction vowel (Wāfī on 224, 370–373).
  if (last?.base === YEH && last.shadda && (last.vowel === "damma" || last.vowel === "kasra") &&
      /^(?:و|ف)?(?:الحي|النسي)$/u.test(tanwinSkeleton(word))) return "certain";
  // An explicit ḍamm/kasr tanwīn is a grammatical ending, not a junction
  // vowel. Require the same aligned word and tanwīn in the independent text.
  if (last && original && (last.tanwin === "damm" || last.tanwin === "kasr") &&
      last.tanwin === original.tanwin && tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  // A source-aligned ḍammah on an ordinary consonant is original: the
  // Ḥafṣ junction uses kasrah, with plural mīm and glide exceptions excluded.
  // Likewise, the matching kasrah of a source-confirmed definite noun is a
  // case/building vowel, including before waṣl (Wāfī on 372–373, 495–498).
  const sameFinal = !!last && !!original && last.base === original.base && last.shadda === original.shadda &&
    last.vowel === original.vowel && tanwinSkeleton(source!) === tanwinSkeleton(word);
  if (sameFinal && last && source && (last.vowel === "damma" && ![MEEM, WAW, YEH].includes(last.base) ||
      last.vowel === "kasra" && hasSourceArticle(source))) return "certain";
  // Before a bare or connecting alif the vowel could be a junction vowel.
  // A written, vocalized qaṭʿ hamzah remains sounded after a moving final;
  // otherwise naql would delete it (Wāfī on 226). In that context the
  // matching last consonant and vowel also establish the original ending.
  const first = next?.letters[0];
  if (last && original && first && first.base !== ALEF && first.base !== HAMZAT_WASL &&
      (!HAMZA_FAMILY.has(first.base) || !!first.vowel) &&
      last.base === original.base && last.shadda === original.shadda &&
      (last.vowel === "damma" || last.vowel === "kasra") && last.vowel === original.vowel &&
      tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  return "flagged";
}
