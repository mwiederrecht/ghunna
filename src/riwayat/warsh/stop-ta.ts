import type { Annotation } from "../../annotation.js";
import { TEH, TEH_MARBUTA } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

const OPEN_FORMS = ["رحمت", "نعمت", "امرات", "سنت", "لعنت", "معصيت", "كلمت", "بقيت", "قرت", "فطرت", "شجرت", "جنت", "ابنت"];

/** Nāfiʿ follows the written feminine ending at a stop (376–378). */
export function stopFeminineTa(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const last = word.letters.at(-1);
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    if (!last || (!stopped && !both)) continue;
    const open = last.base === TEH && OPEN_FORMS.some((name) => {
      const skeleton = tanwinSkeleton(word);
      return skeleton === name || (skeleton.length === name.length + 1 && skeleton.endsWith(name));
    });
    if (last.base !== TEH_MARBUTA && !open) continue;
    const name = open ? RULE_META["waqf-ta-maftuha"].name :
      { arabic: "الوقف على هاء التأنيث", transliteration: "waqf ʿalā hāʾ al-taʾnīth", english: "stop on feminine hāʾ" };
    out.push({ rule: open ? "waqf-ta-maftuha" : "waqf-ta-marbuta", name, range: [last.start, last.end],
      trigger: { letters: chars.slice(last.start, last.end).join(""), description: name.english },
      derivation: open ? "this feminine ending is written with open tāʾ, which Nāfiʿ retains at the stop" :
        "the feminine tāʾ marbūṭah is pronounced as hāʾ at the stop",
      citation: { text: "shatibiyyah", lines: [376, 378] },
      ...(open ? { otherCitations: [{ text: "jazariyyah" as const, lines: [93, 94, 95, 96, 97, 98, 99] }] } : {}),
      waqfDependent: true, confidence: open ? "flagged" : "certain", ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
