import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, MEEM, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";

/** Written mīm sākinah before bāʾ or another explicit consonant. */
export function mimRules(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[] = []): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const following = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }) : undefined;
  for (const word of verse.words) {
    if (word.letters.every((l) => !l.vowel && !l.tanwin && !l.shadda && !l.sukun)) continue;
    for (let i = 0; i < word.letters.length; i++) {
      const mim = word.letters[i]!;
      if (mim.base !== MEEM || !isSakin(mim) || mim.tanwin) continue;
      // KFGQPC may omit the written fatḥah before an inclined alif. Its
      // dagger-alif spelling, including a maqṣūrah seat, requires the
      // preceding consonant to move; do not consult the inclination hint.
      const after = word.letters[i + 1], afterSeat = word.letters[i + 2];
      if (after?.base === DAGGER_ALIF || (after?.base === ALEF_MAKSURA && afterSeat?.base === DAGGER_ALIF)) continue;
      // Tanwīn written on the maqṣūrah seat belongs to this mīm (ʿaman).
      if (after?.base === ALEF_MAKSURA && after.tanwin) continue;
      // An inclined fatḥah can be written without a separate vowel sign.
      // Its sourced inclination span identifies the moving consonant.
      if (existing.some((a) => ["dhawat-al-ya", "taqlil", "imala-kubra"].includes(a.rule) && a.range[0] === mim.start)) continue;
      const internal = word.letters[i + 1];
      const atEnd = !internal;
      if (atEnd && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"))) continue;
      const next = internal ?? verse.words[word.index + 1]?.letters[0] ??
        (word.index === verse.words.length - 1 ? following?.words[0]?.letters[0] : undefined);
      if (!next || [ALEF, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, MEEM].includes(next.base)) continue;
      const rule = next.base === BEH ? "ikhfa-shafawi" : "izhar-shafawi";
      const meta = RULE_META[rule];
      const beyond = atEnd && word.index === verse.words.length - 1;
      const both = beyond && opts.mode === "both" && opts.stopAt !== word.index;
      out.push({ rule, name: meta.name, range: [mim.start, beyond ? mim.end : next.end],
        trigger: { letters: chars.slice(mim.start, mim.end).join(""), description: meta.name.english },
        derivation: next.base === BEH ? "mīm sākinah before bāʾ is concealed with ghunnah" : "mīm sākinah is clear before this non-mīm, non-bāʾ consonant",
        citation: { text: "shatibiyyah", lines: [1151] }, otherCitations: [{ text: "tuhfah", lines: next.base === BEH ? [18, 19, 20] : [18, 19, 22, 23] }],
        waqfDependent: atEnd, confidence: "certain", ...(both ? { appliesIn: "wasl" as const } : {}) });
    }
  }
  return out;
}
