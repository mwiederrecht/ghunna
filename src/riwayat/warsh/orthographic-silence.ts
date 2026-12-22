import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, HAMZA_FAMILY, NOON, WAW } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";

/** Source-identified orthographic alifs; no outcome signs are consulted. */
export function orthographicSilence(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text], meta = RULE_META.silent;
  for (const word of verse.words) {
    const letters = word.letters, last = letters.at(-1), prev = letters.at(-2), before = letters.at(-3);
    if (!last || last.base !== ALEF || !prev) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const skeleton = letters.map(l => String.fromCodePoint(l.base)).join("");
    const ana = /^(?:و|ف)?(?:أنا|انا)$/u.test(skeleton) && prev.base === NOON && prev.vowel === "fatha";
    const following = verse.words[word.index + 1]?.letters[0] ?? (final && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0]?.letters[0] : undefined);
    const retainedAna = !!following && HAMZA_FAMILY.has(following.base) && (following.vowel === "fatha" || following.vowel === "damma");
    const plural = prev.base === WAW && isSakin(prev) && before?.vowel === "damma";
    if (!plural && (!ana || stopped || retainedAna)) continue;
    out.push({ rule: "silent", name: meta.name, range: [last.start, last.end],
      trigger: { letters: chars.slice(last.start, last.end).join(""), description: meta.name.english },
      derivation: plural ? "the alif written after plural wāw is an unpronounced orthographic separator" :
        "the alif of anā is omitted in connection except before an open or ḍamm qaṭʿ hamzah; it returns at a stop",
      citation: { text: "shatibiyyah", lines: [ana ? 521 : 174] }, waqfDependent: ana, confidence: ana && !following ? "flagged" : "certain",
      ...(ana && both ? { appliesIn: "wasl" as const } : {}) });
  }
  return out;
}
