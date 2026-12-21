import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZAT_WASL, HAMZA_FAMILY, KAF, LAM, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** A lexical comparison key; no mushaf outcome marks participate. */
export function tanwinSkeleton(word: Word): string {
  return word.letters.filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
    .map((l) => l.base === HAMZAT_WASL ? ALEF : l.base === ALEF_MAKSURA ? YEH : HAMZA_FAMILY.has(l.base) ? ALEF : l.base)
    .map((cp) => String.fromCodePoint(cp)).join("");
}

/** Distinguish e.g. al-yamm (the sea) from the adjective alīm after naql. */
export function hasExplicitArticle(word: Word): boolean {
  const letters = word.letters;
  for (let i = 0; i + 2 < letters.length; i++) {
    if (![ALEF, HAMZAT_WASL].includes(letters[i]!.base) || letters[i + 1]!.base !== LAM) continue;
    if (!letters.slice(0, i).every((l) => [WAW, FEH, BEH, KAF, LAM].includes(l.base))) continue;
    if (letters[i + 1]!.sukun) return true;
  }
  return false;
}
