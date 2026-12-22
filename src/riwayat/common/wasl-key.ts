import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Match an initial connecting-alif form without looking at outcome hints. */
export function waslFormKey(word: Word, ignoreFinalVowel = false): string {
  const ignored=(base:number)=>base===DAGGER_ALIF||base===SMALL_WAW||base===SMALL_YEH;
  let last=word.letters.length-1;
  while(last>=0&&ignored(word.letters[last]!.base))last--;
  let key="",position=0;
  for(let i=0;i<word.letters.length;i++){
    const l=word.letters[i]!;
    if(ignored(l.base))continue;
    const base=l.base===HAMZAT_WASL?ALEF:l.base===ALEF_MAKSURA?YEH:HAMZA_FAMILY.has(l.base)?ALEF:l.base;
    const vowel=position&&!(ignoreFinalVowel&&i===last)?l.vowel?.[0]??(l.tanwin?`t${l.tanwin}`:"_"):"_";
    key+=`${String.fromCodePoint(base)}${vowel}${position&&l.shadda?"s":""}`;
    position++;
  }
  return key;
}

/** Preserve the written long-alif seat while comparing independent forms;
 * this distinguishes e.g. past iftarā from a present-tense homograph. */
export function waslShapeKey(word: Word): string {
  let key="";
  for(const l of word.letters){
    if(l.base===SMALL_WAW||l.base===SMALL_YEH)continue;
    key+=String.fromCodePoint(l.base===HAMZAT_WASL||HAMZA_FAMILY.has(l.base)?ALEF:l.base);
  }
  return key;
}
