import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZAT_WASL, HAMZA_FAMILY, KAF, LAM, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** A lexical comparison key; no mushaf outcome marks participate. */
export function tanwinSkeleton(word: Word): string {
  let key="";
  for(const letter of word.letters){
    const base=letter.base;
    if(base===DAGGER_ALIF||base===SMALL_WAW||base===SMALL_YEH)continue;
    key+=String.fromCodePoint(base===HAMZAT_WASL?ALEF:base===ALEF_MAKSURA?YEH:HAMZA_FAMILY.has(base)?ALEF:base);
  }
  return key;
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
