import type { Annotation } from "../../annotation.js";
import { ALEF, DAL, REH } from "../../chars.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { NAQL_META } from "./naql.js";

/** Nāfiʿ's exceptional within-word naql in ridʾan (al-Wāfī on 234). */
export function ridaNaql(verse: TokenizedVerse): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const previous = verse.words[word.index - 1], [ra, dal, seat] = word.letters;
    if (!previous || tanwinSkeleton(previous) !== "معي" || tanwinSkeleton(word) !== "ردا" || word.letters.length !== 3 ||
        ra?.base !== REH || ra.vowel !== "kasra" || dal?.base !== DAL || seat?.base !== ALEF || seat.tanwin !== "fath") continue;
    out.push({ rule: "naql", name: NAQL_META.name, range: [dal.start, dal.end],
      trigger: { letters: chars.slice(dal.start, dal.end).join(""), description: NAQL_META.name.english },
      derivation: "in the exceptional word ridʾan, Nāfiʿ transfers the hamzah's vowel to dāl and omits the hamzah, in continuation and at a stop",
      citation: { text: "shatibiyyah", lines: [234] }, waqfDependent: false, confidence: "certain" });
  }
  return out;
}
