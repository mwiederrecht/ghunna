import type { Annotation } from "../../annotation.js";
import { HAMZA_FAMILY, LAM, NOON, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** The fourteen yāʾāt before the definite article in Shāṭibiyyah 407–410.
 * The two-word identities prevent confusing a root yāʾ with possession. */
const FORMS = new Set([
  "لعبادي|الذين", "يعبادي|الذين", "عبادي|الصلحون", "عبادي|الشكور", "عهدي|الظلمين",
  "ارادني|الله", "ربي|الذي", "ااتيني|الكتب", "ايتي|الذين", "اهلكني|الله", "مسني|الشيطن", "مسني|الضر", "ربي|الفوحش",
]);

// Explicitly enumerated exceptions and examples in al-Wāfī 392–406.
// A pair, rather than a bare final yāʾ, distinguishes a possessive or
// first-person object from a lexical yāʾ such as هي and أوحي.
const QAT_FORMS = new Set([
  "اوزعني|ان", "ليبلوني|ااشكر", "سبيلي|ادعوا", "ضيفي|اليس", "لي|امري", "دوني|اولياا",
  "لي|ااية", "ولكني|اريكم", "تحتي|افلا", "فطرني|افلا", "ليحزنني|ان", "اتعدنني|ان",
  "حشرتني|اعمي", "تامروني|اعبد", "ارهطي|اعز", "لي|ادعوكم", "معي|ابدا", "معي|او", "عندي|اولم",
  "بناتي|ان", "انصاري|الي", "بعبادي|انكم", "لعنتي|الي", "ستجدني|ان", "اخوتي|ان", "يدي|اليك",
  "ورسلي|ان", "وامي|الهين", "اجري|الا", "دعااي|الا", "اابااي|ابرهيم", "وحزني|الي", "توفيقي|الا",
  "مني|الا", "نفسي|ان", "لي|الا", "عذابي|اصيب",
  // Further distinct first-person forms covered by the general hamzah
  // chapters, with their next lexical word to avoid root-yāʾ homographs.
  "ربي|انه", "ربي|اعلم", "ربي|ان", "ربي|الي", "ربي|احسن", "ربي|اني", "ربي|اذا",
  "ربي|امدا", "ربي|اكرمن", "ربي|اهنن", "وربي|انه", "بربي|احدا", "لي|ان", "لي|ابي", "ابي|او",
  "مني|انك", "بعدي|اعجلتم", "عني|انه", "نصحي|ان", "شقاقي|ان", "مثواي|انه",
  "اريني|اعصر", "اريني|احمل", "رايي|ان", "بي|اذ", "عبادي|اني", "عصاي|اتوكاا",
  "براسي|اني", "لابي|انه", "بعدي|انك", "بيدي|استكبرت", "امري|الي",
  "وايي|اتهلكنا", "وبني|ان", "انني|انا", "بمصرخي|اني", "عيني|اذ", "لذكري|ان",
]);
const WASL_FORMS = new Set(["لنفسي|اذهب", "ذكري|اذهبا", "قومي|اتخذوا", "بعدي|اسمه"]);
const OTHER_FORMS: Readonly<Record<string, number>> = {
  "وجهي|لله": 414, "وجهي|للذي": 414, "بيتي|للطاافين": 414,
  "ولي|دين": 415, "ومماتي|لله": 416, "معي|من": 417,
  "لي|فاعتزلون": 418, "بي|لعلهم": 418, "ولي|فيها": 419, "لي|لا": 419,
};

export function yaIdafahArticle(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const following = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined;
  for (const word of verse.words) {
    const ya = word.letters.at(-1), next = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 ? following : undefined);
    if (!ya || ya.base !== YEH || ya.vowel !== "fatha" || !next) continue;
    const skeleton = tanwinSkeleton(word), previous = word.letters.at(-2), firstNext = next.letters[0];
    const article = FORMS.has(`${skeleton}|${tanwinSkeleton(next)}`);
    const wasl = WASL_FORMS.has(`${skeleton}|${tanwinSkeleton(next)}`);
    const other = OTHER_FORMS[`${skeleton}|${tanwinSkeleton(next)}`];
    const innī = /^(?:و|ف|ب)?ان(?:ن)?ي$/u.test(skeleton) && previous?.base === NOON && previous.shadda;
    const laallī = /^(?:و|ف)?لعلي$/u.test(skeleton) && previous?.base === LAM && previous.shadda;
    const listed = QAT_FORMS.has(`${skeleton}|${tanwinSkeleton(next)}`);
    const qat = firstNext && HAMZA_FAMILY.has(firstNext.base) && !!firstNext.vowel && (innī || listed || (laallī && firstNext.vowel === "fatha"));
    if (!article && !wasl && !qat && !other) continue;
    const lines = article ? [407, 408, 409, 410] : wasl ? [411, 412] : other ? [other] : skeleton === "بمصرخي" ? [798, 799] : (skeleton === "عيني" && tanwinSkeleton(next) === "اذ" || skeleton === "لذكري" && tanwinSkeleton(next) === "ان") ? [400, 401, 402, 403, 404, 405, 886] : firstNext?.vowel === "fatha" ? (listed ? [390, 391, 392, 393, 394, 395, 396, 397, 398, 399] : laallī ? [390, 391, 398] : [390, 391]) :
      firstNext?.vowel === "kasra" ? [400, 401, 402, 403, 404, 405] : [405, 406];
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const emit = (selected: "fath" | "sukun", context?: "wasl" | "waqf") => {
      const name = { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "first-person suffix yāʾ" };
      out.push({ rule: "ya-idafah", name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: name.english },
        derivation: selected === "fath" ? `Nāfiʿ opens this first-person yāʾ before ${article ? "the definite article" : wasl ? "this hamzat al-waṣl" : other ? "the following consonant in this transmitted form" : "qaṭʿ hamzah"} in continuation` :
          "the first-person suffix yāʾ is sākin at the stop",
        citation: { text: "shatibiyyah", lines }, waqfDependent: true, confidence: "certain",
        wajh: { selected, options: [selected] }, ...(context ? { appliesIn: context } : {}) });
      // Al-Nashr I, pp. 343–344 on ābāʾī ibrāhīm and duʿāʾī illā: at the stop
      // the long yāʾ returns after hamzah, with the three badal lengths.
      if (selected === "sukun" && previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "kasra") {
        const badal = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
        out.push({ rule: "madd-badal", name: badal, range: [ya.start, ya.end],
          trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: badal.english },
          derivation: "at the stop this yāʾ is a long vowel after hamzah. Ibn al-Jazarī, al-Nashr I, pp. 343–344, applies the three badal lengths by analogy",
          citation: { text: "shatibiyyah", lines: [171, 172] }, waqfDependent: true, confidence: "certain", counts: choices.badal,
          wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map(n => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE,
          ...(context ? { appliesIn: context } : {}) });
      }
    };
    if (both) { emit("fath", "wasl"); emit("sukun", "waqf"); }
    else emit(stopped ? "sukun" : "fath");
  }
  return out;
}
