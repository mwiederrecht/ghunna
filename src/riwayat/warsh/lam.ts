import type { Annotation, RuleName, SourceRef } from "../../annotation.js";
import type { Letter, TokenizedVerse } from "../../tokenizer.js";
import { ALEF, DAGGER_ALIF, HEH, LAM, THAL } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

export const LAM_TAGHLIZ_META: { name: RuleName; citation: SourceRef } = {
  name: { arabic: "تغليظ اللام", transliteration: "taghlīẓ al-lām", english: "heavy lām" },
  citation: { text: "shatibiyyah", lines: [359, 360] },
};

/** Sun-lām spellings whose article is obscured by an interrogative alif or
 * by the doubled lexical lām. The divine name is a different word. */
export function exceptionalArticleLam(verse: TokenizedVerse, existing: readonly Annotation[]): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const letters = word.letters, key = tanwinSkeleton(word);
    let first: Letter | undefined, last: Letter | undefined;
    if (key === "الذكرين" && letters[0]?.base === ALEF && letters[1]?.base === DAGGER_ALIF &&
        letters[2]?.base === LAM && letters[3]?.base === THAL) {
      first = letters[2]; last = letters[3];
    } else if (/^(?:و|ف|ب|ك)?الله[بو]$/u.test(key)) {
      const i = letters.findIndex((l, j) => l.base === ALEF && letters[j + 1]?.base === LAM);
      const article = letters[i + 1], doubled = letters[i + 2];
      if (i >= 0 && article?.base === LAM && doubled?.base === LAM && doubled.shadda && letters[i + 3]?.base === HEH) {
        first = article; last = doubled;
      } else if (i >= 0 && article?.base === LAM && article.shadda && letters[i + 2]?.base === HEH) {
        first = article; last = article;
      }
    }
    if (!first || !last || existing.some(a => a.rule === "lam-shamsiyyah" && a.range[0] <= first!.start && first!.start < a.range[1])) continue;
    const meta = RULE_META["lam-shamsiyyah"];
    out.push({ rule: "lam-shamsiyyah", name: meta.name, range: [first.start, last.end],
      trigger: { letters: chars.slice(first.start, first.end).join(""), description: meta.name.english },
      derivation: "the article lām merges into the following sun letter in this source-identified spelling",
      citation: { text: "tuhfah", lines: [24, 26, 27, 28] },
      ...(key === "الذكرين" ? { otherCitations: [{ text: "shatibiyyah" as const, lines: [192, 193] }] } : {}),
      waqfDependent: false, confidence: "certain" });
  }
  return out;
}
