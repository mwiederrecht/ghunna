import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZAT_WASL, KAF, LAM, TEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** Source-aligned plural al-lātī whose vowel is not a separate letter in
 * the Warsh spelling. Keep the reading flagged pending the orthographic
 * equivalence proof, rather than assuming the shorter singular al-latī. */
export function alignedAllati(verse:TokenizedVerse,opts:AnnotateOptions):Annotation[]{
  const result:Annotation[]=[],chars=[...verse.text];
  for(const word of verse.words){
    const target=word.letters, source=opts.alignedSourceWords?.[word.index]?.letters;
    if(!source)continue;
    const i=target.findIndex((l,j)=>l.base===ALEF && target[j+1]?.base===LAM && target[j+2]?.base===TEH &&
      target[j+3]?.base===YEH && j+4===target.length && target.slice(0,j).every(x=>[WAW,FEH,BEH,KAF,LAM].includes(x.base)));
    if(i<0)continue;
    const j=source.findIndex((l,k)=>l.base===HAMZAT_WASL && source[k+1]?.base===LAM && source[k+1]?.shadda &&
      source[k+2]?.base===DAGGER_ALIF && source[k+3]?.base===TEH && [YEH,ALEF_MAKSURA].includes(source[k+4]?.base??-1) &&
      k+5===source.length && source.slice(0,k).every(x=>[WAW,FEH,BEH,KAF,LAM].includes(x.base)));
    if(j<0)continue;
    const lam=target[i+1]!,meta=RULE_META["madd-tabii"];
    result.push({rule:"madd-tabii",name:meta.name,range:[lam.start,lam.end],
      trigger:{letters:chars.slice(lam.start,lam.end).join(""),description:meta.name.english},
      derivation:"the aligned plural relative al-lātī contains a two-count alif after lām; this spelling equivalence remains flagged",
      citation:{text:"shatibiyyah",lines:[168,387]},otherCitations:[{text:"tuhfah",lines:[35,36,37]}],
      waqfDependent:false,confidence:"flagged",counts:2});
  }
  return result;
}
