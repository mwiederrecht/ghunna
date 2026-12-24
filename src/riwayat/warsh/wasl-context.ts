import { ALEF, DAGGER_ALIF, MEEM, NOON, SMALL_WAW, SMALL_YEH, WAW } from "../../chars.js";
import { tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { WASL_CONTEXT_FORMS } from "./wasl-context-lexicon.js";

/** Recover the consonantal identity of the sourced ʾ-m-n substitution when
 * matching an adjacent Warsh word to its independent Tanzil context. */
function contextKey(word: Word | undefined): string {
  if (!word) return "";
  const core = word.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
  const original = tanwinSkeleton(word), cps = [...original];
  for (let i = 1; i + 2 < core.length; i++) {
    if (core[i]?.base === WAW && core[i - 1]?.base === MEEM && core[i - 1]?.vowel === "damma" &&
        core[i + 1]?.base === MEEM && core[i + 1]?.vowel === "kasra" && core[i + 2]?.base === NOON) cps[i] = String.fromCodePoint(ALEF);
  }
  return cps.join("");
}
/** Neighbouring lexical context drawn from the Tanzil text; conflicts stay
 * unknown rather than inferring a hamzah class from a muṣḥaf outcome mark. */
export function contextWaslClass(verse: TokenizedVerse, word: Word, opts: AnnotateOptions): "wasl" | "qat" | undefined {
  const previous = verse.words[word.index - 1] ?? (word.index === 0 && opts.precedingText ? tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1) : undefined);
  const following = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
  const prev = contextKey(previous), next = contextKey(following), target = tanwinSkeleton(word);
  const full = prev && next ? WASL_CONTEXT_FORMS.get(`${prev}|${target}|${next}`) : undefined;
  if (full) return full;
  const left = prev ? WASL_CONTEXT_FORMS.get(`${prev}|${target}|`) : undefined;
  const right = next ? WASL_CONTEXT_FORMS.get(`|${target}|${next}`) : undefined;
  return left && right && left !== right ? undefined : left ?? right;
}
