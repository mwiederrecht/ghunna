import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, HAMZA_FAMILY, HEH, TEH, WAW } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { waslFormKey } from "../common/wasl-key.js";
import { NAQL_PREDECESSOR_FORMS } from "./naql-predecessor-lexicon.js";
import { NAQL_META } from "./naql.js";
import { originalStopVowel } from "./stop-vowel.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { originallySakin } from "./aligned-naql.js";

/** Naql followed by an original alif of badal: min āmana, ibnayy Ādam,
 * laqad ātaynā, etc. The initial written alif and small alif are letters,
 * not the maddah or rounded-zero signs used in the independent audit. */
export function naqlBadal(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  const pairs: { before: Word; after: Word; external: boolean; stoppedBefore: boolean }[] = [];
  if (opts.precedingText && !opts.startFresh && verse.words[0]) {
    const before = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    if (before) pairs.push({ before, after: verse.words[0], external: true, stoppedBefore: false });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) pairs.push({ before: verse.words[i]!, after: verse.words[i + 1]!, external: false, stoppedBefore: opts.stopAt === i });
  for (const { before, after, external, stoppedBefore } of pairs) {
    const end = before.letters.at(-1), first = after.letters[0], alif = after.letters[1], next = after.letters[2];
    if (!end || !first || first.base !== ALEF || first.vowel || !alif || !next) continue;
    const preceding = tanwinSkeleton(before), target = tanwinSkeleton(after);
    const finalTanwin = !!end.tanwin || (end.base === ALEF && !!before.letters.at(-2)?.tanwin);
    const longAlif = alif.base === DAGGER_ALIF && (end.vowel === "fatha" || finalTanwin);
    const longWaw = alif.base === WAW && !alif.vowel && end.vowel === "damma" && /^(?:اوت|اوحي)/u.test(target);
    if (!longAlif && !longWaw) continue;
    const particle = /^(?:(?:و|ف)?ل?|ا?ف)?(?:من|عن|بل|قل|قد|هل|اذ|ان|او|ام|لم)$/u.test(preceding);
    const feminine = /^(?:و|ف)?(?:قالت|كانت)$/u.test(preceding);
    const permitted = finalTanwin || particle || feminine || NAQL_PREDECESSOR_FORMS.has(waslFormKey(before, true)) || ["ابني", "لو", "ولو"].includes(preceding);
    if (!permitted) continue;
    const certain = (preceding === "من" && target === "امن") || (preceding === "ابني" && target === "ادم") ||
      (preceding === "ولقد" && target === "اتينا") || (preceding === "من" && /^اوت/u.test(target)) ||
      (preceding === "قد" && /^اوتيت/u.test(target)) || (finalTanwin && preceding === "بلدا" && target === "امنا");
    const sourceBefore=external?opts.alignedPreviousWord:opts.alignedSourceWords?.[before.index];
    const sourceAfter=opts.alignedSourceWords?.[after.index],sourceHamza=sourceAfter?.letters[0];
    const sourceTransfer=!!sourceBefore&&originallySakin(sourceBefore)&&!!sourceHamza&&
      HAMZA_FAMILY.has(sourceHamza.base)&&sourceHamza.vowel===(longAlif?"fatha":"damma");
    const confirmedTransfer = sourceTransfer || existing.some(a => a.rule === "naql" && a.confidence === "certain" &&
      a.range[0] <= first.start && a.range[1] >= first.end);
    const original = sourceAfter?.letters;
    const confirmedLong = !!original?.[0] && HAMZA_FAMILY.has(original[0].base) &&
      original[0].vowel === (longAlif ? "fatha" : "damma") && !!original[1] && isMaddLetter(original,1) &&
      original[2]?.base === next.base;
    // In this named farsh, Nāfiʿ has an alif where Ḥafṣ has a short
    // vowel; the complete aligned word and its vowels identify the form.
    const farshLong = longAlif && !!original && original.length === 4 && after.letters.length === 5 &&
      !!original[0] && HAMZA_FAMILY.has(original[0].base) && original[0].vowel === "fatha" &&
      original[1]?.base === TEH && original[1].vowel === "fatha" && original[2]?.base === WAW && isSakin(original[2]) &&
      original[3]?.base === HEH && next.base === TEH && next.vowel === "damma" &&
      after.letters[3]?.base === WAW && after.letters[4]?.base === HEH;
    const confidence = certain || confirmedTransfer && (confirmedLong || farshLong) ? "certain" : "flagged";
    // The transferred hamzah can be established even where the following
    // letter's badal or two-hamzah treatment still needs its own proof.
    const naqlConfidence=certain||sourceTransfer?"certain":"flagged";
    if (!stoppedBefore && !existing.some((a) => a.rule === "naql" && a.range[0] <= first.start && first.start < a.range[1])) {
      const start = external ? first.start : end.start;
      out.push({ rule: "naql", name: NAQL_META.name, range: [start, first.end],
        trigger: { letters: chars.slice(start, first.end).join(""), description: NAQL_META.name.english },
        derivation: `the initial hamzah's ${longAlif ? "fatḥah" : "ḍammah"} transfers to the preceding sākin or tanwīn`,
        citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: true, confidence: naqlConfidence });
      const silent = RULE_META.silent;
      out.push({ rule: "silent", name: silent.name, range: [first.start, first.end],
        trigger: { letters: chars.slice(first.start, first.end).join(""), description: silent.name.english },
        derivation: "the original initial hamzah is omitted after naql",
        citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence: naqlConfidence });
    }
    // The interrogative-alif and other fixed-sukūn cases have their own
    // stronger rule; do not misclassify their alif as ordinary badal.
    if (next.shadda || isSakin(next)) continue;
    const final = after.index === verse.words.length - 1;
    const stopped = opts.stopAt === after.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== after.index;
    const finalFollower = after.letters.length === 3 && next.tanwin !== "fath";
    const rawm = opts.riwayah?.stopVowel === "rawm" && originalStopVowel(after, opts.riwayah?.stopHaKinayah) !== null;
    const stopChanges = finalFollower && !rawm;
    if (!stopped || !stopChanges) {
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [alif.start, alif.end],
        trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: name.english },
        derivation: stoppedBefore ? "after a stop the original initial hamzah is restored before this badal letter" : "the original madd letter after the transferred hamzah has the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: farshLong ? [171, 172, 226, 943] : [171, 172, 226] }, waqfDependent: finalFollower, confidence,
        counts: choices.badal, wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) },
        tahrirat: TAHRIRAT_SOURCE, ...(both && stopChanges ? { appliesIn: "wasl" as const } : {}) });
    }
    if (stopChanges && (stopped || both)) {
      const count = opts.riwayah?.maddArid ?? 6, meta = RULE_META["madd-arid-lissukun"];
      out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [alif.start, next.end],
        trigger: { letters: chars.slice(alif.start, next.end).join(""), description: meta.name.english },
        derivation: "at a stop the final consonant after the original badal letter becomes sākin and takes stop-induced madd",
        citation: { text: "shatibiyyah", lines: [176, 226] }, waqfDependent: true, confidence: "flagged", counts: count,
        wajh: { selected: `${count} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] },
        ...(both ? { appliesIn: "waqf" as const } : {}) });
    }
  }
  return out;
}
