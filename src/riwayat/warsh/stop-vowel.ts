import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HAMZAT_WASL, HEH, KAF, LAM, MEEM, NOON, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { Letter, Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { waslFormKey } from "../common/wasl-key.js";
import { WASL_PLURAL_FORMS } from "./wasl-plural-lexicon.js";
import { PLURAL_OBJECT_STEMS } from "./plural-object-forms.js";
import { STOP_HA_FORMS } from "./stop-ha-forms.js";
import { STOP_VOWEL_EVIDENCE } from "./stop-vowel-evidence.js";
import { stopVowelFormKey } from "./stop-vowel-key.js";

// Unambiguous pronominal examples and related forms named in al-Wāfī on
// Shāṭibiyyah 374–375. Other hāʾ words require morphological review.
const KNOWN_HA = new Set(["له", "به", "ربه", "قلبه", "زوجه", "قتلوه", "صلبوه", "نسوه", "شروه", "تخشاه", "تخشيه", "يحرفونه", "عقلوه", "فيه", "اخيه", "عليه", "اليه", "لوالديه", "اجتباه", "اجتبه", "هداه", "منه", "عنه", "عنده", "لديه", "بعده", "قبله", "دونه", "معه", "بينه", "امامه", "فوقه", "تحته", "خلفه", "غيره", "كله", "بعضه", "وجهه", "يديه", "لدنه", "فليصمه", "ليصمه", "يعلمه", "يرضه", "محله", "تخلفه", "نفسه", "القيه", "القه", "اهلكته", "اهله", "اماته", "اقبره", "اسمه", "حوله", "مثله", "ميثاقه", "ميثقه",
  "رسوله", "قومه", "لقومه", "فضله", "عباده", "ايته", "اايته", "رحمته", "سبحنه", "سبحانه", "سبيله", "رسله", "بامره", "امره", "لنفسه", "باذنه", "لابيه", "اياه", "كذبوه", "جنوده", "جااه", "وعده",
  "خطيته", "خطياته", "اضربوه", "يتمنوه", "تجدوه", "اوتوه", "ملقوه", "ملاقوه", "احذروه", "اكتبوه", "تكتبوه", "تخفوه", "تبدوه", "عهده", "نزله", "نبذه", "اشتريه", "يتلونه", "شطره", "يعرفونه", "بنيه", "لبنيه", "عقبيه", "باخذيه", "بااخذيه", "نوحيه", "يوتيه", "لابويه", "نصليه", "نوتيه", "رااه", "راه",
  "يعيده", "افتريه", "ماله", "يده", "موزينه", "وحده", "ملايه", "هويه", "مسه", "عبده", "ملاكته", "عمله", "نعمته", "امه", "باايته", "ذريته", "ياتيه", "اخاه", "حمده", "الونه", "يمينه", "ولديه", "رزقه", "اجره", "راسه", "ملكه", "كتبه", "حملته", "نصره", "نوته", "ماويه", "اوليااه", "مواضعه", "انزله", "عبادته", "يجعله"]);
// These final hāʾs are part of the word, not feminine hāʾ or hāʾ al-sakt.
const LEXICAL_HA = new Set(["الله", "والله", "فالله", "بالله", "تالله", "لله", "ولله", "فلله", "فواكه", "فوكه", "وجوه", "الوجوه", "بالوجوه", "وجه", "بوجه", "لوجه"]);
const GENITIVE_NOUN_FOLLOWERS: Readonly<Record<string, string>> = { سم: "الخياط", ارض: "الله", غافر: "الذنب", وقابل: "التوب", شديد: "العقاب",
  لحن: "القول", صوت: "النبيا", حبل: "الوريد", زبر: "الاولين", نار: "السموم", غسق: "اليل", جاعل: "الملاكة", جو: "السماا",
  اصل: "الجحيم", جنب: "الله", باس: "الله" };
const lexicalLaghw = (key: string) => /^(?:و|ف)?(?:اللغو|باللغو|للغو)$/u.test(key);
const sameStopBase = (left: number, right: number) => left === right || HAMZA_FAMILY.has(left) && HAMZA_FAMILY.has(right);
const knownHaWithPrefix = (key: string) => KNOWN_HA.has(key) ||
  ["و", "ف", "ب", "ك", "ل", "وب", "وك", "ول", "فب", "فك", "فل"]
    .some(prefix => key.startsWith(prefix) && KNOWN_HA.has(key.slice(prefix.length)));
// A final wāw with an ordinary case vowel is consonantal, except in the
// particles aw/law where a junction can introduce that vowel (Wāfī 373).
const consonantalFinalWaw = (word: Word) => word.letters.length > 1 && !/^(?:و|ف)?(?:او|لو)$/u.test(tanwinSkeleton(word));
// These declinable nouns end in a consonantal yāʾ; it is not the
// shortened long yāʾ in yuḥyī before a following waṣl.
const lexicalFinalYa = (key: string) => /^(?:و|ف)?(?:(?:ال|بال|لل)هدي|(?:ال|بال|لل)?خزي|(?:ال|بال|لل)راي|(?:ال|بال|لل)(?:بغي|وحي|عمي)|كغلي)$/u.test(key);
const hasSourceArticle = (word: Word) => word.letters.some((letter, i) =>
  (letter.base === HAMZAT_WASL && word.letters[i + 1]?.base === LAM &&
    word.letters.slice(0, i).every(prefix => [WAW, FEH, BEH, KAF, LAM].includes(prefix.base))) ||
  // After the preposition li- the article alif is omitted in writing.
  (letter.base === LAM && (letter.vowel === "kasra" || letter.vowel === "fatha") &&
    word.letters[i + 1]?.base === LAM &&
    word.letters.slice(0, i).every(prefix => [WAW, FEH].includes(prefix.base))));
const lexicalHa = (word: Word) => {
  const key = tanwinSkeleton(word), l = word.letters;
  const last = originalStopLetter(word);
  const haIndex = last?.base === HEH ? l.indexOf(last) : -1;
  const ilah = haIndex >= 3 && l[haIndex - 1]?.base === DAGGER_ALIF &&
    l[haIndex - 2]?.base === LAM && l[haIndex - 2]?.vowel === "fatha" &&
    !!l[haIndex - 3] && [ALEF, ...HAMZA_FAMILY].includes(l[haIndex - 3]!.base) && l[haIndex - 3]?.vowel === "kasra";
  // Yantahi and tantahi, jussives of intahā: the hāʾ is a root letter and its
  // kasrah stood before the dropped yāʾ, so it lasts (372).
  const intaha = /^(?:و|ف)?[يتنا]نته$/u.test(key) && last?.vowel === "kasra" && l[haIndex - 1]?.vowel === "fatha";
  return intaha || LEXICAL_HA.has(key) || (/^[وف]/u.test(key) && LEXICAL_HA.has(key.slice(1))) ||
    (key === "تكره" && l[0]?.vowel === "damma" && l[2]?.vowel === "kasra") ||
    (/^(?:و|ف|ب|ل)?(?:ال)?اله$/u.test(key) && ilah) ||
    (key === "نفقه" && l.length === 4 && l[0]?.vowel === "fatha" &&
    !!l[1] && !l[1].vowel && !l[1].tanwin && !l[1].shadda && l[2]?.vowel === "fatha");
};
export type HaStopApproach = "restricted" | "allow-all";

/** A following sounded consonant or qaṭʿ hamzah supplies no junction vowel. */
export function soundedFollowingOnset(next?: Word): boolean {
  const first = next?.letters[0];
  return !!first && first.base !== ALEF && first.base !== HAMZAT_WASL &&
    !!first.vowel;
}

/** Textual and grammatical evidence for independently identified endings. */
export function stopVowelReadingEvidence(word: Word, dropAddedYa = false, next?: Word): { description: string; lines: number[] } | undefined {
  const key = tanwinSkeleton(word), last = originalStopLetter(word, dropAddedYa);
  if (key === "يعقوب" && last?.vowel === "damma")
    return { description: "al-Wāfī on 762–763 and al-Taysīr, Sūrat Hūd, transmit nominative Yaʿqūbu for Nāfiʿ", lines: [762, 763] };
  if (key === "تبشرون" && last?.vowel === "kasra")
    return { description: "al-Wāfī on 804 and al-Taysīr, Sūrat al-Ḥijr, transmit the light nūn with kasrah for Nāfiʿ", lines: [804] };
  if (["العظيم", "العليم", "الحكيم", "الاكرم"].includes(key) && last?.vowel === "damma")
    return { description: "this definite noun has the written nominative vowel; al-Wāfī on 372 includes grammatical case vowels", lines: [372] };
  if (key === "عباد" && last?.vowel === "kasra")
    return { description: "the genitive in fa-bashshir ʿibādi is the noun's original vowel; al-Wāfī discusses this word on 439", lines: [372, 439] };
  if (key === "وعيد" && last?.vowel === "kasra")
    return { description: "the original kasrah of waʿīdi remains available for rawm when the additional yāʾ is omitted; al-Wāfī on 437–438", lines: [372, 437, 438] };
  if (/^(?:و|ف)?دين$/u.test(key) && last?.vowel === "kasra")
    return { description: "the written genitive of dīni is a grammatical case vowel, as described by al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && /^(?:و|ف)?ابن$/u.test(key) && next && tanwinSkeleton(next) === "السبيل")
    return { description: "ibni in ibni al-sabīl is the genitive noun, rather than the similarly spelled imperative ibni; al-Wāfī on 372 includes case vowels", lines: [372] };
  if (last?.vowel === "kasra" && dropAddedYa && key === "ااتين")
    return { description: "the original nūn kasrah remains when Warsh omits the additional yāʾ of ātāniya at a stop; al-Wāfī on 429", lines: [372, 429] };
  const nextLast = next && originalStopLetter(next);
  if (last?.vowel === "kasra" && next && GENITIVE_NOUN_FOLLOWERS[key] === tanwinSkeleton(next) &&
      (nextLast?.vowel === "kasra" || nextLast?.tanwin === "kasr"))
    return { description: "the written genitive noun heads this construct with the following genitive noun; al-Wāfī on 372 includes case vowels", lines: [372] };
  const genitiveNoun = /^(?:و|ف)?(?:اشد|بروح|روح|تصريف|كحب|لغير|بذات|قلوب|مرضات|رسول|فاطر|تاويل|بذكر|صدور|طعام|بيوم|ليوم|بيد|بعهد|فباذن|عزم|سواا|نساا|ثواب|ابتغاا|ورق|لقاا|ارذل|جانب|اثر|طلوع|معصيت|لسنت|ملكوت|رباط|لامر|لحدود|لاهل|دار|ايام|وراا|خزاان|وعاا|نار|اوزار|جلود|كلمح|لدلوك|غسق|جذع|جذوع|اعين|كطي|مال|اقام|شطا|كعذاب|لخلق|اعناق|غيب|بالعشي|حول|اعداا|دعاا|روضات|فورب|كهشيم|اقطار|كامثل|اللالا|لذكر|كعرض|لاول|مطلع|لحب)$/u.test(key) ||
    (/^(?:و|ف)?(?:خلق|عمل)$/u.test(key) && !word.letters[word.letters.indexOf(last!) - 1]?.shadda) ||
    (/^(?:و|ف)?حظ$/u.test(key) && word.letters[word.letters[0] && [WAW, FEH].includes(word.letters[0].base) ? 1 : 0]?.vowel === "fatha") ||
    (/^(?:و|ف)?(?:اصحب|لاصحب|كصحب|باصحب|شعار|اختلف|خطوت|امول|كتب|صرط|ايت|ظلمت|علم|كلمت|لكلمت|غيبت|صلوت|همزت|عورت|حرمت|غمرت|مسكن|ثمرت)$/u.test(key) && word.letters.some(l => l.base === DAGGER_ALIF));
  if (last?.vowel === "kasra" && genitiveNoun)
    return { description: "the written kasrah belongs to this declinable noun or adjective in a genitive construction; al-Wāfī on 372 includes grammatical case vowels", lines: [372] };
  if (last?.vowel === "damma" && key === "ابرهيم")
    return { description: "the written ḍammah is the nominative case of the proper name Ibrāhīm; al-Wāfī on 372 includes grammatical case vowels", lines: [372] };
  if (last?.vowel === "damma" && /^(?:ي)?زكرياا$/u.test(key))
    return { description: "the nominative or vocative ḍammah of hamzated Zakariyyāʾ is specified by al-Wāfī on 553 and al-Taysīr in Āl ʿImrān", lines: [372, 553] };
  if (last?.vowel === "damma" && key === "نفصل" && next && tanwinSkeleton(next) === "الايت")
    return { description: "nufaṣṣilu is an indicative verb with its original ḍammah before the connective article; al-Wāfī on 372 includes fixed and case vowels", lines: [372] };
  if (last?.vowel === "damma" && key === "السيا" && next && tanwinSkeleton(next) === "الا")
    return { description: "al-sayyiʾu has the written nominative ḍammah before illā; al-Wāfī on 372 includes grammatical case vowels", lines: [372] };
  if (last?.base === KAF && last.vowel === "kasra" && key === "ابوك")
    return { description: "the attached feminine second-person kāf has an original kasrah; al-Wāfī on 372 includes fixed vowels", lines: [372] };
  if (last?.vowel === "kasra" && key === "يبني" && last.shadda)
    return { description: "Nāfiʿ reads the doubled yāʾ of yā bunayyi with kasrah; al-Wāfī on 756–758", lines: [372, 756, 758] };
  if (last?.vowel === "kasra" && last.shadda && /^(?:الامي|العلي|للحي)$/u.test(key))
    return { description: "the doubled final yāʾ carries the noun or adjective's original genitive kasrah; al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && key === "باييم")
    return { description: "the written genitive is the case vowel of bi-ayyāmi; al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && key === "شيع" && word.letters[0]?.vowel === "kasra" && !word.letters[1]?.shadda)
    return { description: "the written kasrah is the genitive of shiyaʿi, distinct from the imperative shayyiʿ; al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && key === "زبر" && word.letters[0]?.vowel === "damma" && word.letters[1]?.vowel === "damma")
    return { description: "the written kasrah is the genitive of zuburi; al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && (key === "ننج" && last.shadda || /^(?:يناد|يردن|لهاد|واد|بهد|صال)$/u.test(key)))
    return { description: "the original kasrah remains when the unwritten yāʾ is omitted at a stop; al-Taysīr, Yūnus, and al-Nashr II, 137–139 describe the script-based stop", lines: [372] };
  if (last?.vowel === "kasra" && (/^(?:و|ف)?(?:يعص|يغن|يهد|تبغ|تق|يوت|يات)$/u.test(key) ||
      /^(?:و|ف)?(?:اتق|ليتق|يتق)$/u.test(key) && word.letters.some(l => l.base === TEH && l.shadda) ||
      /^(?:و|ف)?ليود$/u.test(key) && last.shadda || key === "ايت" && word.letters[0]?.vowel === "kasra" && !word.letters.some(l => l.base === DAGGER_ALIF)))
    return { description: "the kasrah precedes the weak-final yāʾ deleted by the jussive or imperative; al-Sirāj on the additional yāʾs names ittaqi, yughni, tabghi, taqi, yaʿṣi and yahdi, and al-Ghayth, al-Baqarah, names falyuʾaddi", lines: [372] };
  const lastIndex = last ? word.letters.indexOf(last) : -1;
  const beforeNun = word.letters[lastIndex - 1], beforeAlif = word.letters[lastIndex - 2];
  if (key === "يقوم" && last?.base === MEEM && last.vowel === "kasra" && word.letters[1]?.base === DAGGER_ALIF)
    return { description: "the genitive kasrah before the omitted vocative yāʾ is original; al-Sirāj's chapter on additional yāʾs names yā qawmi", lines: [372] };
  if (last?.base === NOON && last.vowel === "kasra" && beforeNun && [ALEF, DAGGER_ALIF].includes(beforeNun.base) &&
      !beforeNun.vowel && beforeAlif?.vowel === "fatha")
    return { description: "the written kasrah of final nūn after long alif is a grammatical or fixed vowel, including dual endings; al-Wāfī on 372", lines: [372] };
  if (last?.vowel === "kasra" && last.shadda && key === "يشاق")
    return { description: "the kasrah of yushāqqi separates the two qāfs of the word itself and stays at a stop, so rawm is open (Abū Shāmah, p. 271; the rule in al-Nashr II, p. 122)", lines: [372, 373] };
  if (last?.vowel === "damma" && /^(?:و|ف)?يقول$/u.test(key))
    return { description: "the long-wāw imperfect has its original nominative ḍammah; al-Wāfī on 506 and al-Taysīr, al-Baqarah, name Nāfiʿ's reading at ḥattā yaqūlu", lines: [372, 506] };
  if (last?.vowel === "damma" && last.shadda && /^(?:و|ف)?(?:العلي|الغني|القوي|الولي|ولي|ام|اي)$/u.test(key))
    return { description: "the doubled final consonant carries the noun's nominative ḍammah; al-Wāfī on 372 includes grammatical case vowels", lines: [372] };
  if ((last?.vowel === "damma" || last?.vowel === "kasra") && /^(?:و|ف)?(?:ال|لل)نبيا$/u.test(key))
    return { description: "the written ending is the case or building vowel of Nāfiʿ's hamzated al-nabīʾ; al-Wāfī on 458–459 and 372", lines: [372, 458, 459] };
  return undefined;
}

/** The written ṣilah letter after a hāʾ drops at the stop. */
export function originalStopLetter(word: Word, dropAddedYa = false): Letter | undefined {
  const last = word.letters.at(-1), before = word.letters.at(-2);
  // In al-malaʾu and tilqāʾi the alif or yāʾ after the hamzah is only its
  // carrier (al-Nashr I, pp. 448, 451); the hamzah is the last sound.
  if (last && before && HAMZA_FAMILY.has(before.base) && !last.vowel && !last.tanwin &&
      (last.base === ALEF && (before.vowel === "damma" || before.tanwin === "damm") ||
       last.base === YEH && !!last.sukun && before.vowel === "kasra")) return before;
  return last && (([SMALL_WAW, SMALL_YEH].includes(last.base) && before?.base === HEH) ||
    (dropAddedYa && last.base === SMALL_YEH)) ? before : last;
}

/** After fatḥ, long alif or a non-glide sākin, both opinions on hāʾ
 * permit rawm. A sounded following onset proves its written vowel was not
 * introduced by naql or by a two-sukūn junction (Wāfī on 373–375). */
export function unrestrictedHaBeforeSound(word: Word, next?: Word): boolean {
  const last = originalStopLetter(word);
  if (!last || last.base !== HEH || (last.vowel !== "damma" && last.vowel !== "kasra") || !soundedFollowingOnset(next)) return false;
  const before = word.letters[word.letters.indexOf(last) - 1];
  if (!before) return false;
  if (before.vowel === "fatha") return true;
  if (before.vowel || before.tanwin || before.shadda) return false;
  // An alif-shaped, omitted hamzah can follow a transferred kasrah or
  // ḍammah. Do not mistake that preceding sound for an unrestricted alif.
  const earlier = word.letters[word.letters.indexOf(before) - 1];
  if (before.base === ALEF && (earlier?.vowel === "kasra" || earlier?.vowel === "damma")) return false;
  return ![WAW, YEH, ALEF_MAKSURA, SMALL_WAW, SMALL_YEH].includes(before.base);
}

export function pronominalHaStop(word: Word): { letter: Letter; vowel: "damma" | "kasra"; restricted: boolean } | null {
  const letter = originalStopLetter(word);
  if (lexicalHa(word)) return null;
  const key = tanwinSkeleton(word);
  const at = letter ? word.letters.indexOf(letter) : -1;
  const before = at >= 0 ? word.letters[at - 1] : undefined;
  const beforeWaw = at >= 0 ? word.letters[at - 2] : undefined;
  const beforeMim = at >= 0 ? word.letters[at - 3] : undefined;
  const inna = /^(?:و|ف)?انه$/u.test(key) && before?.base === NOON && !!before.shadda;
  const questionLahu = key === "اله" && word.letters[0]?.vowel === "fatha" &&
    word.letters[1]?.base === LAM && word.letters[1]?.vowel === "fatha" && at === 2;
  // The independently sourced plural-verb lexicon has the uninflected
  // -ū + separator-alif form. On attachment of hāʾ the separator is absent.
  // This identifies the object suffix without consulting ṣilah marks.
  const stem = key.endsWith("وه") ? `${key.slice(0, -1)}ا` : "";
  const stemWord = { ...word, letters: word.letters.slice(0, at) };
  const sourcedStem = at > 0 && PLURAL_OBJECT_STEMS.has(waslFormKey(stemWord));
  const pluralVerb = before?.base === WAW && !before.vowel && !before.tanwin && !before.shadda &&
    (["damma", "fatha"].includes(beforeWaw?.vowel ?? "") && sourcedStem ||
      beforeWaw?.vowel === "damma" && (WASL_PLURAL_FORMS.has(stem) ||
        (/^[وف]/u.test(stem) && WASL_PLURAL_FORMS.has(stem.slice(1)))));
  // In -tumūhu / -kumūhu the plural addressee suffix is followed by the
  // singular object hāʾ; al-Ghayth discusses dakhaltumūhu at its hāʾ chapter.
  const compoundSuffix = /(?:تموه|كموه)$/u.test(key) && before?.base === WAW &&
    !before.vowel && !before.tanwin && !before.shadda && beforeWaw?.base === MEEM && beforeWaw.vowel === "damma" &&
    !!beforeMim && [TEH, KAF].includes(beforeMim.base) && beforeMim.vowel === "damma";
  // -nāhu: the first-person plural suffix precedes the singular object
  // hāʾ, as in anzalnāhu (al-Ghayth, Sūrat al-Qadr).
  const naSuffix = !!before && [ALEF, DAGGER_ALIF].includes(before.base) &&
    !before.vowel && !before.tanwin && beforeWaw?.base === NOON && beforeWaw.vowel === "fatha";
  // Abū Shāmah, p. 105: the hāʾ of hādhihi is treated like that of the pronoun.
  const hadhihi = /^(?:و|ف|ب|ل|ك)?هذه$/u.test(key);
  const known = hadhihi || inna || questionLahu || pluralVerb || compoundSuffix || naSuffix || STOP_HA_FORMS.has(key) || knownHaWithPrefix(key);
  if (!letter || letter.base !== HEH || !known || (letter.vowel !== "damma" && letter.vowel !== "kasra")) return null;
  if (!before) return null;
  const restricted = before.vowel === "damma" || before.vowel === "kasra" ||
    ([WAW, YEH].includes(before.base) && (before.sukun || (!before.vowel && !before.tanwin && !before.shadda)));
  return { letter, vowel: letter.vowel, restricted };
}

/** Yaḥkumu, taktumu and their like end in a mīm of the root, not in the mīm of
 * the plural, which alone is excepted (373). Warsh gives the plural mīm a
 * vowel only before a hamzah or a connecting hamzah, so before any other
 * sounded letter a vowelled mīm belongs to the word. */
function rootMim(word: Word, next?: Word): boolean {
  if (/[ايتن](?:حكم|كتم)$/u.test(tanwinSkeleton(word))) return true;
  const first = next?.letters[0];
  return !!first && !HAMZA_FAMILY.has(first.base) && soundedFollowingOnset(next);
}

/** Conservative identification of an original final ḍammah/kasrah. */
export function originalStopVowel(word: Word, haApproach: HaStopApproach = "restricted", dropAddedYa = false, next?: Word): "damma" | "kasra" | null {
  const h = pronominalHaStop(word);
  if (h) return h.restricted && haApproach === "restricted" ? null : h.vowel;
  const last = originalStopLetter(word, dropAddedYa);
  const skeleton = tanwinSkeleton(word);
  if (!last || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, TEH_MARBUTA].includes(last.base) ||
      // Tanwīn cannot be attached to the pronominal suffix; an explicitly
      // tanwīn-bearing hāʾ is therefore a lexical consonant.
      (last.base === HEH && !last.tanwin && !lexicalHa(word) && !unrestrictedHaBeforeSound(word, next)) ||
      (last.base === YEH && !last.shadda && !last.tanwin && !lexicalFinalYa(skeleton)) ||
      (last.base === WAW && !last.shadda && !last.tanwin && !consonantalFinalWaw(word))) return null;
  // Tanwīn marks a noun: ānin (55:43) and fānin (55:24) are not particles.
  if (!last.tanwin && /^(?:و|ف)?(?:قل|(?:ل|م|ب|ك)?من|عن|بل|ل?قد|هل|اذ|ل?ان|لم|لن|قم|يكن)$/u.test(skeleton) ||
      (/^(?:و|ف)?(?:ام|لكن)$/u.test(skeleton) && !last.shadda) || /(?:يوماذ|حيناذ)$/u.test(skeleton)) return null;
  if (skeleton === "افمن" && !last.shadda) return null;
  // Al-Nashr II, 140 explicitly identifies the final mīm of hāʾum as
  // mīm al-jamʿ, even though it follows hamzah rather than hāʾ or kāf.
  if (/^(?:و|ف)?هاام$/u.test(skeleton)) return null;
  // The doubled final mīm of the opening letters alif-lām-mīm is sākin at
  // a stop. A lexical alamin (pain) must not be treated as the opening.
  if (skeleton === "الم" && last.shadda && !last.tanwin) return null;
  // These imperatives and feminine past forms end in sukūn. A written
  // junction vowel may resolve two sukūns or come from naql (Wāfī 373).
  // Shaddah distinguishes imperative bashshir from the noun bashar.
  const beforeLastLetter = word.letters[word.letters.indexOf(last) - 1];
  const femininePast = /^(?:و|ف|ل)?(?:قالت|التفت|كانت|ليست|فسدت|ااتت|انزلت|اخذت|دامت|ردت|خلت|بلغت|جاات|برزت|ازلفت|وقعت|بدت|احضرت|دخلت|تراات|غلقت|ارسلت|فصلت|كسبت|اجتمعت|اشارت|خشعت|عنت|غلبت|زاغت|تبينت|علمت|اشرقت|ربت|بغت|اقبلت|ازفت|اقتربت|انشقت|رجت|بست|قضيت|حملت|فتحت|سيرت|نفعت|دكت|زلزلت|اخرجت)$/u.test(skeleton) &&
    beforeLastLetter?.vowel === "fatha" && !(skeleton === "لعنت" && word.letters.at(-3)?.sukun); // the noun laʿnat (24:7)
  const imperative = /^(?:و|ف)?(?:ليتوكل|جهد|اصبر|اقم|ارجع|ليملل|ذر|اصفح|استغفر|قصص|اقصص|انبذ|سال|اصنع|اذهب|اترك|ذق|ارتقب|ليتنافس|ليستعفف|ليعمل|ليكفر|ارسل|اخرج|خذ|اضمم|انتظر|ادخل|اعبد|اعمل|اامن)$/u.test(skeleton) ||
    /^(?:و|ف)?(?:بشر|حرض|سبح|ذكر|مهل|رتل|تبتل)$/u.test(skeleton) && !!beforeLastLetter?.shadda;
  if (femininePast || last.vowel === "kasra" && (imperative ||
      !last.shadda && /^(?:و|ف)?(?:يتبدل|يتخذ|يعلم|يضلل|يطع|تطع|يرد|تخف|يشاقق|يوفق|يلعن|يستغفر|يجد|يكسب|تدخل|يرسل|يذكر|يحادد|يسكن|يدخل|يفسح|يرفع|يشاق|ينقلب|يستمع|نهلك|نجعل|تزد|يهن|يشا|تطرد|تحزن|يايس|ياياس|نتبع|توجل|يجعل|تفرح|يفتح|تتبع|تحنث|اعهد|تعبد|اقل)$/u.test(skeleton))) return null;
  // Wāfī on 355–357 and 373 explicitly names these imperatives: their
  // final kasrah before waṣl is introduced only to resolve the junction.
  if (last.vowel === "kasra" && /^(?:و|ف)?(?:انذر|انظر|اذكر|انحر|اقترب|ليحذر|لينظر)$/u.test(skeleton)) return null;
  // Al-Wāfī on 373 names falyanẓur before al-insān as a junction
  // vowel: the imperative's final rāʾ is intrinsically sākin.
  if (/^(?:و)?فلينظر$/u.test(skeleton)) return null;
  // These are plural endings only with the characteristic vowel on the
  // preceding hāʾ/kāf/tāʾ. A lexical mīm in aḥkami or ḥukmin is not
  // mīm al-jamʿ (al-Wāfī on 373).
  const beforeLast = last.base === MEEM ? word.letters[word.letters.indexOf(last) - 1] : undefined;
  if (last.base === MEEM && !last.tanwin && beforeLast && !rootMim(word, next) &&
      (beforeLast.base === HEH && (beforeLast.vowel === "damma" || beforeLast.vowel === "kasra") ||
       [KAF, TEH].includes(beforeLast.base) && beforeLast.vowel === "damma")) return null;
  if (last.vowel === "damma" || last.tanwin === "damm") return "damma";
  if (last.vowel === "kasra" || last.tanwin === "kasr") return "kasra";
  return null;
}

/** Establish only endings backed by lexical evidence or an aligned word;
 * a vowel that may have arisen at a junction remains flagged. */
export function stopVowelConfidence(word: Word, source?: Word, next?: Word, dropAddedYa = false, sourceNext?: Word): "certain" | "flagged" {
  if (pronominalHaStop(word) || lexicalHa(word) || /^(?:و|ف|ب|ل)?(?:الحمد|رب|الرحيم)$/u.test(tanwinSkeleton(word))) return "certain";
  // Once ineligible endings have been excluded, an ordinary sounded onset
  // cannot supply a transferred vowel or force two sukūns to be resolved.
  if (soundedFollowingOnset(next)) return "certain";
  const last=originalStopLetter(word, dropAddedYa), original=source && originalStopLetter(source);
  // The carrier is written for the hamzah's own vowel, not for a junction
  // (al-Nashr I, pp. 448, 451–452), as in min nabaʾi l-mursalīn.
  if (last && HAMZA_FAMILY.has(last.base) && last !== word.letters.at(-1)) return "certain";
  if (last?.base === WAW && lexicalLaghw(tanwinSkeleton(word)) && (last.vowel === "damma" || last.vowel === "kasra")) return "certain";
  if (last?.base === YEH && lexicalFinalYa(tanwinSkeleton(word)) && (last.vowel === "damma" || last.vowel === "kasra")) return "certain";
  // Both are declinable nouns. The latter is Nāfiʿ's specifically named
  // hamzah-to-yāʾ reading, not a junction vowel (Wāfī on 224, 370–373).
  if (last?.base === YEH && last.shadda && (last.vowel === "damma" || last.vowel === "kasra") &&
      /^(?:و|ف)?(?:الحي|النسي)$/u.test(tanwinSkeleton(word))) return "certain";
  // The two readings are explicitly distinguished in al-Taysīr, Sūrat
  // Hūd (Yaʿqūb nominative) and Sūrat al-Ḥijr (tubashshirūni with kasrah).
  if (stopVowelReadingEvidence(word, dropAddedYa, next)) return "certain";
  if (repeatedOriginalVowelEvidence(word, source)) return "certain";
  if (alignedWaslDammaEvidence(word, next, sourceNext, dropAddedYa)) return "certain";
  if (alignedBiGenitiveEvidence(word, source, next, sourceNext)) return "certain";
  // A written ḍamm/kasr tanwīn is itself a grammatical final vowel. Known
  // exceptional endings (including yawm-iʾidh) were excluded above.
  if (last?.tanwin === "damm" || last?.tanwin === "kasr") return "certain";
  // The two texts can write a pronounced tanwīn differently.  The vowel
  // itself is still original when the independent aligned text writes the
  // corresponding tanwīn on the same final consonant of the same word.
  if (last && original && last.base === original.base && last.shadda === original.shadda &&
      ((last.vowel === "damma" && original.tanwin === "damm") ||
       (last.vowel === "kasra" && original.tanwin === "kasr")) &&
      tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  // A source-aligned ḍammah on an ordinary consonant is original: the
  // Ḥafṣ junction uses kasrah, with plural mīm and glide exceptions excluded.
  // Likewise, the matching kasrah of a source-confirmed definite noun is a
  // case/building vowel, including before waṣl (Wāfī on 372–373, 495–498).
  const sameFinal = !!last && !!original && last.base === original.base && last.shadda === original.shadda &&
    last.vowel === original.vowel && tanwinSkeleton(source!) === tanwinSkeleton(word);
  // A bare, unvowelled alif can be the seat of a transferred qaṭʿ hamzah.
  // Do not use the matching source ḍamma alone to rule out a Warsh-specific
  // junction vowel there; the word needs separate grammatical evidence.
  const first = next?.letters[0];
  const possibleNaql = first?.base === ALEF && !first.vowel;
  if (sameFinal && last && source && (last.vowel === "damma" && !possibleNaql && ![MEEM, WAW, YEH].includes(last.base) ||
      last.vowel === "kasra" && hasSourceArticle(source))) return "certain";
  // Before a bare or connecting alif the vowel could be a junction vowel.
  // A written, vocalized qaṭʿ hamzah remains sounded after a moving final;
  // otherwise naql would delete it (Wāfī on 226). In that context the
  // matching last consonant and vowel also establish the original ending.
  if (last && original && first && first.base !== ALEF && first.base !== HAMZAT_WASL &&
      (!HAMZA_FAMILY.has(first.base) || !!first.vowel) &&
      last.base === original.base && last.shadda === original.shadda &&
      (last.vowel === "damma" || last.vowel === "kasra") && last.vowel === original.vowel &&
      tanwinSkeleton(source!) === tanwinSkeleton(word)) return "certain";
  return "flagged";
}

/** The same independent vocalized form occurs where the next onset cannot
 * introduce a junction vowel. Its final letter and vowel must also match. */
export function repeatedOriginalVowelEvidence(word: Word, source?: Word): string | undefined {
  const last = originalStopLetter(word), original = source && originalStopLetter(source);
  if (!source || !last || !original || !sameStopBase(last.base, original.base) || last.vowel !== original.vowel ||
      tanwinSkeleton(source) !== tanwinSkeleton(word) || stopVowelFormKey(source) !== stopVowelFormKey(word)) return undefined;
  return STOP_VOWEL_EVIDENCE.get(stopVowelFormKey(source));
}

/** A source-aligned connective onset cannot transfer a qaṭʿ vowel. On an
 * ordinary final consonant the written ḍammah is not the kasrah used to
 * resolve two sukūns; the glide and plural-mīm cases are excluded. */
export function alignedWaslDammaEvidence(word: Word, next?: Word, sourceNext?: Word, dropAddedYa = false): boolean {
  const last=originalStopLetter(word, dropAddedYa), first=next?.letters[0];
  const before=last && word.letters[word.letters.indexOf(last)-1];
  const pluralMim=last?.base === MEEM && !!before &&
    (before.base === HEH && (before.vowel === "damma" || before.vowel === "kasra") ||
      [KAF, TEH].includes(before.base) && before.vowel === "damma" || /^(?:و|ف)?هاام$/u.test(tanwinSkeleton(word)));
  return !!last && !!first && first.base === ALEF &&
    sourceNext?.letters[0]?.base === HAMZAT_WASL && last.vowel === "damma" &&
    !pluralMim && ![WAW, YEH].includes(last.base);
}

/** The preposition bi- governs a genitive noun. Match its full vocalized
 * form to the independent text and confirm that the next onset is waṣl. */
export function alignedBiGenitiveEvidence(word: Word, source?: Word, next?: Word, sourceNext?: Word): boolean {
  const letters=word.letters, first=letters[0];
  const prefixIndex=first && [WAW, FEH].includes(first.base) ? 1 : 0;
  const prefix=letters[prefixIndex], last=originalStopLetter(word), original=source && originalStopLetter(source);
  const before=last && letters[letters.indexOf(last)-1];
  const pluralMim=last?.base === MEEM && !!before &&
    (before.base === HEH && (before.vowel === "damma" || before.vowel === "kasra") ||
      [KAF, TEH].includes(before.base) && before.vowel === "damma");
  const nextFirst=next?.letters[0];
  return !!source && !!prefix && prefix.base === BEH && prefix.vowel === "kasra" && letters.length - prefixIndex >= 3 &&
    !!last && !!original && last.vowel === "kasra" && original.vowel === "kasra" &&
    !pluralMim && ![WAW, YEH].includes(last.base) && sameStopBase(last.base, original.base) &&
    !/^(?:و|ف)?بمن$/u.test(tanwinSkeleton(word)) && !!nextFirst && nextFirst.base === ALEF &&
    sourceNext?.letters[0]?.base === HAMZAT_WASL && stopVowelFormKey(word) === stopVowelFormKey(source);
}
