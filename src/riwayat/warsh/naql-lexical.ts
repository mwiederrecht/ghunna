import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { waslFormKey } from "../common/wasl-key.js";
import { NAQL_META } from "./naql.js";
import { QAT_NAQL_FORMS, QAT_NAQL_FINAL_FORMS } from "./qat-naql-lexicon.js";
import { NAQL_PREDECESSOR_FORMS } from "./naql-predecessor-lexicon.js";

const particle = (s: string) => /^(?:(?:و|ف)?ل?|ا?ف)?(?:من|عن|بل|قل|قد|هل|اذ|ان|او|لم|لو)$/u.test(s);
const feminineVerb = (s: string) => /^(?:و|ف)?(?:قالت|كانت)$/u.test(s);
// These initial-qaṭʿ forms lose their written vowel to the preceding sākin;
// the list is lexical, never extracted from the Warsh outcome signs.
const QAT_SKELETONS = new Set(["انثي", "اخري", "اخريهم", "اخريهن", "اخت", "اختها", "اكله", "اكلها", "اكل", "اوليهم", "اوليهن", "اذن", "امما", "امهتهم", "اخالفكم"]);
const qatCandidate = (word: TokenizedVerse["words"][number]) => QAT_NAQL_FORMS.has(waslFormKey(word)) || QAT_NAQL_FINAL_FORMS.has(waslFormKey(word, true)) || QAT_SKELETONS.has(tanwinSkeleton(word));
// The same bare spelling can also be the declarative verb with hamzat al-waṣl;
// here the preceding qul identifies the interrogative example in al-Baqarah.
const interrogativeIttakhadhtum = (before: TokenizedVerse["words"][number], after: TokenizedVerse["words"][number]) =>
  tanwinSkeleton(before) === "قل" && tanwinSkeleton(after) === "اتخذتم";
const checkedNaql = (before: TokenizedVerse["words"][number], after: TokenizedVerse["words"][number], tanwin: boolean) => {
  const prior = tanwinSkeleton(before), next = tanwinSkeleton(after);
  return (tanwin && ((prior === "عذاب" && next === "اليم") || (prior === "ومتع" && next === "الي"))) ||
    (prior === "اسكن" && next === "انت") || (prior === "واذ" && next === "اخذنا") ||
    (prior === "قل" && next === "اتخذتم") || (prior === "ولو" && next === "انهم") ||
    (prior === "تعلم" && next === "ان");
};

/** Naql before independently sourced qaṭʿ forms, after tanwīn or known sākin particles. */
export function lexicalNaql(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  if (opts.precedingText && !opts.startFresh) {
    const previous = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    const word = verse.words[0], alif = word?.letters[0], last = previous?.letters.at(-1), prior = previous?.letters.at(-2);
    const source = last?.tanwin ? last : last?.base === ALEF && prior?.tanwin ? prior : last;
    const predecessor = previous && (particle(tanwinSkeleton(previous)) || feminineVerb(tanwinSkeleton(previous)) || NAQL_PREDECESSOR_FORMS.has(waslFormKey(previous, true)));
    if (word && alif?.base === ALEF && word.letters[1]?.base !== DAGGER_ALIF && source &&
        (source.tanwin || predecessor) && (qatCandidate(word) || (previous && interrogativeIttakhadhtum(previous, word)))) {
      const trigger = chars.slice(alif.start, alif.end).join("");
      const confidence = checkedNaql(previous!, word, !!source.tanwin) ? "certain" : "flagged";
      out.push({ rule: "naql", name: NAQL_META.name, range: [alif.start, alif.end],
        trigger: { letters: trigger, description: NAQL_META.name.english },
        derivation: "this sourced qaṭʿ-hamzah form follows tanwīn or an independently sourced sākin-final form in the preceding verse; its vowel transfers to that sound",
        citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
      const meta = RULE_META.silent;
      out.push({ rule: "silent", name: meta.name, range: [alif.start, alif.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: "the initial hamzah is omitted after inferred naql from the supplied preceding verse",
        citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
    }
  }
  for (let i = 1; i < verse.words.length; i++) {
    if (opts.stopAt === i - 1) continue;
    const word = verse.words[i]!, previous = verse.words[i - 1]!;
    const alif = word.letters[0], last = previous.letters.at(-1), prior = previous.letters.at(-2);
    if (!alif || !last || alif.base !== ALEF || word.letters[1]?.base === DAGGER_ALIF ||
        !(qatCandidate(word) || interrogativeIttakhadhtum(previous, word))) continue;
    const source = last.tanwin ? last : last.base === ALEF && prior?.tanwin ? prior : last;
    const contextualJussive = tanwinSkeleton(previous) === "تعلم" && tanwinSkeleton(word) === "ان" &&
      i >= 2 && tanwinSkeleton(verse.words[i - 2]!) === "الم";
    const predecessor = (particle(tanwinSkeleton(previous)) || feminineVerb(tanwinSkeleton(previous)) || NAQL_PREDECESSOR_FORMS.has(waslFormKey(previous, true)) || tanwinSkeleton(previous) === "ذواتي" || contextualJussive) && !last.shadda;
    if (!source.tanwin && !predecessor) continue;
    if (existing.some((a) => a.rule === "silent" && a.range[0] === alif.start)) continue;
    const trigger = chars.slice(source.start, source.end).join("");
    const confidence = checkedNaql(previous, word, !!source.tanwin) ? "certain" : "flagged";
    out.push({ rule: "naql", name: NAQL_META.name, range: [source.start, alif.end], trigger: { letters: trigger, description: NAQL_META.name.english },
      derivation: "the sourced qaṭʿ-hamzah form follows tanwīn or an independently sourced sākin-final form; its hamzah vowel transfers to the preceding sound",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
    const meta = RULE_META.silent;
    out.push({ rule: "silent", name: meta.name, range: [alif.start, alif.end],
      trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: meta.name.english },
      derivation: confidence === "certain" ? "the initial hamzah is omitted after naql" :
        "the hamzah is omitted after this inferred naql; the independently sourced lexical match requires review",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence });
  }
  return out;
}
