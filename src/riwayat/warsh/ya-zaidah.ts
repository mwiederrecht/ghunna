import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, SMALL_YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Identities from al-Wāfī on Shāṭibiyyah 423–438.  The neighbouring
 * lexical word disambiguates another occurrence of the same spelling.  The
 * small yāʾ is a written letter here, not an outcome hint. */
const FORMS: readonly { word: string; before?: string; after?: string; line: number }[] = [
  { word: "يسر", before: "اذا", line: 423 },
  { word: "الداع", before: "الي", line: 423 },
  { word: "الجوار", before: "ايته", line: 423 },
  { word: "المناد", after: "من", line: 423 },
  { word: "يهدين", before: "ان", line: 423 },
  { word: "يوتين", before: "ان", line: 423 },
  { word: "تعلمن", before: "ان", line: 423 },
  { word: "اخرتن", before: "لان", line: 424 },
  { word: "تتبعن", before: "الا", line: 424 },
  { word: "نبغ", before: "كنا", line: 424 },
  { word: "يات", before: "يوم", after: "لا", line: 424 },
  { word: "دعاا", before: "وتقبل", line: 425 },
  { word: "اتمدونن", after: "بمال", line: 426 },
  { word: "الداع", before: "يدع", line: 426 },
  { word: "بالواد", before: "الصخر", line: 427 },
  { word: "اكرمن", before: "ربي", line: 428 },
  { word: "اهنن", before: "ربي", line: 428 },
  { word: "ااتين", before: "فما", after: "الله", line: 429 },
  { word: "كالجواب", before: "وجفان", line: 430 },
  { word: "والباد", before: "فيه", line: 430 },
  { word: "المهتد", before: "فهو", line: 430 },
  { word: "اتبعن", before: "ومن", line: 431 },
  { word: "تسالن", before: "فلا", after: "ما", line: 432 },
  { word: "التلق", before: "يوم", line: 435 },
  { word: "التناد", before: "يوم", line: 435 },
  { word: "الداع", before: "دعوة", after: "اذا", line: 436 },
  { word: "دعان", before: "اذا", after: "فليستجيبوا", line: 436 },
  { word: "نذير", before: "كيف", line: 437 },
  { word: "لتردين", before: "كدت", line: 437 },
  { word: "ترجمون", before: "ان", line: 437 },
  { word: "فاعتزلون", before: "لي", line: 437 },
  { word: "ونذر", before: "عذابي", line: 437 },
  { word: "وعيد", before: "وخاف", line: 438 },
  { word: "وعيد", before: "فحق", line: 438 },
  { word: "وعيد", before: "يخاف", line: 438 },
  { word: "ينقذون", before: "ولا", line: 438 },
  { word: "يكذبون", before: "ان", line: 438 },
  { word: "نكير", before: "كان", line: 438 },
];

export function yaZaidah(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const previous = opts.precedingText ? tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1) : undefined;
  const following = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined;
  for (const word of verse.words) {
    const ya = word.letters.at(-1);
    if (ya?.base !== SMALL_YEH) continue;
    const before = verse.words[word.index - 1] ?? (word.index === 0 ? previous : undefined);
    const after = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 ? following : undefined);
    const sk = tanwinSkeleton(word), prev = before && tanwinSkeleton(before), next = after && tanwinSkeleton(after);
    const form = FORMS.find((x) => x.word === sk && (!x.before || x.before === prev) && (!x.after || x.after === next));
    if (!form) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const emit = (selected: "ithbat" | "hadhf", context?: "wasl" | "waqf") => {
      const name = { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "transmitted additional yāʾ" };
      out.push({ rule: "ya-zaidah", name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: name.english },
        derivation: selected === "ithbat" ? "Warsh retains this transmitted yāʾ in continuation" : "Warsh omits this transmitted yāʾ at the stop",
        citation: { text: "shatibiyyah", lines: [420, 422, form.line] }, waqfDependent: true, confidence: "certain",
        wajh: { selected, options: [selected] }, ...(context ? { appliesIn: context } : {}) });
    };
    if (both) { emit("ithbat", "wasl"); emit("hadhf", "waqf"); }
    else emit(stopped ? "hadhf" : "ithbat");
    // An unvocalized retained yāʾ is a normal two-count madd before a
    // pronounced non-hamzah. Before qaṭʿ, the general munfaṣil pass takes
    // precedence; ātnī's open yāʾ is a consonant, not a madd letter.
    const first = after?.letters[0];
    const prior = word.letters.at(-2);
    // An additional yāʾ immediately after a sounded hamzah has the badal
    // cause; the later badal pass supplies its ruling and allowed lengths.
    if (!stopped && !ya.vowel && first && first.base !== ALEF && !HAMZA_FAMILY.has(first.base) &&
        !(prior && HAMZA_FAMILY.has(prior.base) && prior.vowel === "kasra")) {
      const meta = RULE_META["madd-tabii"];
      out.push({ rule: "madd-tabii", name: meta.name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: meta.name.english },
        derivation: "the retained yāʾ has ordinary two-count length in continuation before a non-hamzah",
        citation: { text: "shatibiyyah", lines: [168, 420, 422, form.line] }, waqfDependent: true,
        confidence: "certain", counts: 2, ...(both ? { appliesIn: "wasl" as const } : {}) });
    }
  }
  return out;
}
