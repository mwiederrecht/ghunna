import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HAMZAT_WASL, KAF, LAM, SMALL_WAW, SMALL_YEH, TEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Prefixed imperative and other connecting alifs, established by the
 * aligned Tanzil spelling rather than an outcome mark in the Warsh text. */
export function alignedPrefixedWasl(verse:TokenizedVerse, opts:AnnotateOptions, existing:readonly Annotation[]):Annotation[]{
  const out:Annotation[]=[],chars=[...verse.text];
  const canonical=(base:number)=>base===ALEF_MAKSURA?YEH:base===DAGGER_ALIF||HAMZA_FAMILY.has(base)?ALEF:base;
  for(const word of verse.words){
    const source=opts.alignedSourceWords?.[word.index]?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
    const target=word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
    if(!source||source.length!==target.length)continue;
    for(let i=1;i+1<target.length;i++){
      const alif=target[i]!;
      const next=verse.words[word.index+1], stem=target.slice(i).map(l=>String.fromCodePoint(l.base)).join("");
      const isri=stem==="اسر" && !!next && ["باهلك","بعبادي"].includes(tanwinSkeleton(next));
      const ittaba=stem==="اتبع" && target[i+1]?.shadda && !!next && tanwinSkeleton(next)==="سببا";
      const farsh=isri?765:ittaba?849:undefined;
      if(alif.base!==ALEF || alif.vowel || !(source[i]?.base===HAMZAT_WASL || farsh && source[i]?.base===ALEF_HAMZA_ABOVE) ||
          !target.slice(0,i).every((l,j)=>[WAW,FEH,BEH,KAF,LAM,TEH].includes(l.base) || j===0 && l.base===ALEF && l.vowel==="fatha" && source[j]?.base===ALEF_HAMZA_ABOVE) ||
          source.some((l,j)=>j!==i && canonical(l.base)!==canonical(target[j]!.base)) ||
          existing.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===alif.start))continue;
      const meta=RULE_META["hamzat-wasl"];
      out.push({rule:"hamzat-wasl",name:meta.name,range:[alif.start,alif.end],
        trigger:{letters:chars.slice(alif.start,alif.end).join(""),description:meta.name.english},
        derivation:"the aligned source identifies this prefixed alif as hamzat al-waṣl; it is omitted after the attached conjunction",
        citation:{text:"shatibiyyah",lines:[174,...(farsh?[farsh]:[])]},otherCitations:[{text:"jazariyyah",lines:[100,101]}],
        waqfDependent:false,confidence:"certain"});
    }
  }
  return out;
}
