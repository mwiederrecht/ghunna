import { ALEF, LAM, SHAMSI_LETTERS } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";

/** Known article-initial sākin after a stem-final alif. The alif disappears
 * in connected recitation; its fatḥ or inclination returns at the stop. */
export function inclinationContext(verse: TokenizedVerse, word: Word, opts: AnnotateOptions): "all" | "waqf" | "none" {
  const final = word.index === verse.words.length - 1;
  const next = verse.words[word.index + 1] ?? (final && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
  const first = next?.letters[0], lam = next?.letters[1], following = next?.letters[2];
  const relative = ["الذي", "الذين", "التي"].includes(next?.letters.map((l) => String.fromCodePoint(l.base)).join("") ?? "");
  const article = first?.base === ALEF && lam?.base === LAM && !lam.vowel &&
    (lam.sukun || (!!following && SHAMSI_LETTERS.has(following.base) && following.shadda) || relative);
  if (!article) return "all";
  if (opts.stopAt === word.index || (final && opts.mode === "stop")) return "all";
  return final && opts.mode === "both" ? "waqf" : "none";
}
