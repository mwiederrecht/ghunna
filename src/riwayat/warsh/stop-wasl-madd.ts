import type { Annotation } from "../../annotation.js";
import { ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Restore long vowels suppressed before a connecting alif. Al-Nashr 1:415
 * and 1:446 describe the junction and the abbreviated spelling. */
export function restoredWaslMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    if (opts.stopAt !== word.index && !(word.index === verse.words.length - 1 && opts.mode === "stop")) continue;
    const last = word.letters.at(-1), previous = verse.words[word.index - 1], next = verse.words[word.index + 1];
    const prior = verse.words[word.index - 2];
    const before = previous && tanwinSkeleton(previous), after = next && tanwinSkeleton(next);
    const stem = tanwinSkeleton(word);
    const waslFollows = !!next && existing.some(a => a.rule === "hamzat-wasl" && a.range[0] === next.letters[0]?.start);
    const source = opts.alignedSourceWords?.[word.index];
    const sourceEnd = source?.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).at(-1);
    const sourceMaqsura = !!source && sourceEnd?.base === ALEF_MAKSURA && tanwinSkeleton(source) === stem;
    const sourcedInclination = !!last && existing.some(a => ["taqlil", "fath-ra", "dhawat-al-ya"].includes(a.rule) &&
      a.range[0] <= last.start && a.range[1] >= last.end);
    const restoredAlif = last?.base === ALEF_MAKSURA && !last.vowel && !last.tanwin && !last.shadda && !last.sukun &&
      (["الي", "علي", "حتي"].includes(stem) || sourceMaqsura || sourcedInclination);
    if (last && restoredAlif && waslFollows && !existing.some(a => a.rule.startsWith("madd-") &&
        a.range[0] <= last.start && last.start < a.range[1])) {
      const meta = RULE_META["madd-tabii"];
      out.push({ rule: "madd-tabii", name: meta.name, range: [last.start, last.end],
        trigger: { letters: chars.slice(last.start, last.end).join(""), description: meta.name.english },
        derivation: "at the stop the final long vowel suppressed before the following connecting alif returns with two counts",
        citation: { text: "shatibiyyah", lines: [168, 335, 336] }, waqfDependent: true, confidence: "certain", counts: 2 });
      continue;
    }
    const yuhyi = stem === "يحي" && word.letters[0]?.vowel === "damma" && (before === "كذلك" && after === "الله" || before === "وانه" && after === "الموتي" ||
      before === "كيف" && after === "الارض" || before === "وهو" && after === "الموتي" ||
      before === "الله" && after === "الارض" || before === "من" && !!prior && tanwinSkeleton(prior) === "قال" && after === "العظم");
    const waYuhyi = stem === "ويحي" && word.letters[1]?.vowel === "damma" && before === "الحي" && after === "الارض";
    const tuhyī = stem === "تحي" && word.letters[0]?.vowel === "damma" && before === "كيف" && after === "الموتي";
    const nuhyī = stem === "نحي" && word.letters[0]?.vowel === "damma" && before === "نحن" && after === "الموتي";
    const uhyī = (stem === "احي" && word.letters[0]?.vowel === "damma" ||
      stem === "واحي" && word.letters[1]?.vowel === "damma") && after === "الموتي";
    const muhyī = stem === "لمحي" && word.letters[1]?.vowel === "damma" && after === "الموتي";
    if (!last || last.base !== YEH || last.vowel !== "kasra" || last.shadda || !(yuhyi || waYuhyi || tuhyī || nuhyī || uhyī || muhyī) || !waslFollows ||
        existing.some(a => a.rule.startsWith("madd-") && a.range[0] <= last.start && last.start < a.range[1])) continue;
    const meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [last.start, last.end],
      trigger: { letters: chars.slice(last.start, last.end).join(""), description: meta.name.english },
      derivation: "at a stop the final long yāʾ of this form of aḥyā returns; al-Nashr 1:415, 446 describes its suppression at the following waṣl and its abbreviated spelling",
      citation: { text: "shatibiyyah", lines: [168] }, waqfDependent: true, confidence: "certain", counts: 2 });
  }
  return out;
}
