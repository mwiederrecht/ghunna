import type { Annotation } from "../../annotation.js";
import { ALEF, LAM, MEEM, YEH } from "../../chars.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { NAQL_META } from "./naql.js";

/** The alif of the article's qaṭʿ hamzah transfers kasrah to the lām in
 * al-īmān; its original madd yāʾ remains. After li-, the article's connecting
 * alif is absent in the rasm, so that naql needs its own explicit annotation. */
export function naqlArticleIman(verse: TokenizedVerse, choices: Choices): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    if (!tanwinSkeleton(word).endsWith("لايمن")) continue;
    const l = word.letters;
    for (let i = 1; i + 2 < l.length; i++) {
      const lam = l[i - 1], carrier = l[i], ya = l[i + 1], meem = l[i + 2];
      if (!lam || lam.base !== LAM || lam.vowel !== "kasra" || !carrier || carrier.base !== ALEF || carrier.vowel ||
          !ya || ya.base !== YEH || ya.vowel || ya.sukun || !meem || meem.base !== MEEM || meem.vowel !== "fatha") continue;
      const previous = l[i - 2];
      const contracted = previous?.base === LAM && previous.vowel === "kasra";
      const article = previous?.base === ALEF || contracted;
      if (!article) continue;
      if (contracted) out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, carrier.end],
        trigger: { letters: chars.slice(lam.start, carrier.end).join(""), description: NAQL_META.name.english },
        derivation: "in the contracted article of lil-īmān, the hamzah's kasrah is transferred to the article lām",
        citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: false, confidence: "certain" });
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [ya.start, ya.end],
        trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: name.english },
        derivation: "the original yāʾ of al-īmān follows the transferred hamzah and has the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: false, confidence: "certain",
        counts: choices.badal, wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) },
        tahrirat: TAHRIRAT_SOURCE });
    }
  }
  return out;
}
