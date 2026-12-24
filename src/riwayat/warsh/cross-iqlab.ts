import type { Annotation } from "../../annotation.js";
import { ALEF, BEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { hasExplicitArticle, tanwinSkeleton } from "../common/tanwin-key.js";
import { TANWIN_IQLAB_FORMS } from "./tanwin-iqlab-lexicon.js";

/** Tanwīn followed by bāʾ in an explicitly supplied following verse. */
export function crossVerseIqlab(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1);
  if (!word || opts.stopAt === word.index) return [];
  const first = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0]?.letters[0];
  if (first?.base !== BEH) return [];
  const last = word.letters.at(-1), prior = word.letters.at(-2);
  if (!last) return [];
  const source = last.tanwin ? last : last.base === ALEF && prior?.tanwin ? prior : last;
  let confidence: "certain" | "flagged" = "certain";
  if (!source.tanwin) {
    if (!last.vowel || hasExplicitArticle(word)) return [];
    const vowel = last.vowel === "fatha" ? "fath" : last.vowel === "damma" ? "damm" : "kasr";
    if (!TANWIN_IQLAB_FORMS.has(`${tanwinSkeleton(word)}:${vowel}`)) return [];
    // A caller-provided aligned source can independently confirm the
    // original tanwīn even when the following bāʾ begins the next verse.
    const aligned=opts.alignedSourceWords?.[word.index];
    confidence=aligned?.letters.slice(-2).some(l=>l.tanwin===vowel)?"certain":"flagged";
  }
  const meta = RULE_META.iqlab, chars = [...verse.text];
  return [{ rule: "iqlab", name: meta.name, range: [source.start, source.end],
    trigger: { letters: chars.slice(source.start, source.end).join(""), description: meta.name.english },
    derivation: confidence === "certain" ? "tanwīn meets bāʾ at the beginning of the supplied following verse" :
      "an independently sourced tanwīn form meets bāʾ at the beginning of the supplied following verse; the lexical match needs review",
    citation: { text: "shatibiyyah", lines: [290] }, waqfDependent: true, confidence,
    ...(opts.mode === "both" ? { appliesIn: "wasl" as const } : {}) }];
}
