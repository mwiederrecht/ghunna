import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, TEH_MARBUTA } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** Stop on explicit fatḥ-tanwīn written on or before an alif seat. */
export function iwadMadd(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    const seat = word.letters.at(-1), prev = word.letters.at(-2);
    if (!seat || !prev || ![ALEF, ALEF_MAKSURA].includes(seat.base) || prev.base === TEH_MARBUTA ||
        !(seat.tanwin === "fath" || prev.tanwin === "fath")) continue;
    const meta = RULE_META["madd-iwad"];
    out.push({ rule: "madd-iwad", name: meta.name, range: [prev.start, seat.end],
      trigger: { letters: chars.slice(prev.start, seat.end).join(""), description: meta.name.english },
      derivation: "at a stop the explicit fatḥ-tanwīn is replaced by a two-count alif",
      // Shāṭibiyyah 385 discusses one particular stop on ayyan-mā; it is
      // not a general statement of ʿiwaḍ. Keep the shared stop source as
      // the primary citation and the poem's example as an additional one.
      citation: { text: "jazariyyah", lines: [103] }, otherCitations: [{ text: "shatibiyyah", lines: [385] }],
      waqfDependent: true, confidence: "certain", counts: 2, ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
