import type { Annotation } from "../../annotation.js";
import { ALEF, LAM, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { NAQL_META } from "./naql.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** The uniquely transmitted qul ī wa-rabbī (al-Wāfī on 171–175, 226). */
export function naqlIi(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (let i = 0; i + 1 < verse.words.length; i++) {
    const before = verse.words[i]!, word = verse.words[i + 1]!, lam = before.letters.at(-1), [hamza, ya] = word.letters;
    if (!/^(?:و|ف)?قل$/u.test(tanwinSkeleton(before)) || lam?.base !== LAM || lam.vowel !== "kasra" ||
        tanwinSkeleton(word) !== "اي" || word.letters.length !== 2 || hamza?.base !== ALEF || hamza.vowel !== "kasra" ||
        ya?.base !== YEH || ya.vowel || ya.shadda) continue;
    if (opts.stopAt !== i) {
      out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, hamza.end],
        trigger: { letters: chars.slice(lam.start, hamza.end).join(""), description: NAQL_META.name.english },
        derivation: "in qul ī the hamzah's kasrah transfers to the sākin lām, and the initial hamzah is omitted in continuation",
        citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: true, confidence: "certain" });
      const meta = RULE_META.silent;
      out.push({ rule: "silent", name: meta.name, range: [hamza.start, hamza.end],
        trigger: { letters: chars.slice(hamza.start, hamza.end).join(""), description: meta.name.english },
        derivation: "the initial hamzah is omitted after naql in qul ī; its written kasrah permits a fresh start",
        citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence: "certain" });
    }
    const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    out.push({ rule: "madd-badal", name, range: [ya.start, ya.end],
      trigger: { letters: chars.slice(ya.start, ya.end).join(""), description: name.english },
      derivation: "the long yāʾ of ī follows the original hamzah and retains the transmitted badal lengths",
      citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: false, confidence: "certain", counts: choices.badal,
      wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE });
  }
  return out;
}
