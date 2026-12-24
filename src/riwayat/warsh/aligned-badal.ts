import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, LAM, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** Initial ā written as bare alif plus dagger alif, independently confirmed
 * by a source word whose first two sounds are hamzah and long alif. */
export function alignedInitialBadal(verse:TokenizedVerse, opts:AnnotateOptions, choices:Choices, existing:readonly Annotation[]):Annotation[] {
  const out:Annotation[]=[], chars=[...verse.text];
  for(const word of verse.words){
    const [carrier,madd,next]=word.letters, source=opts.alignedSourceWords?.[word.index]?.letters;
    const stopped=opts.stopAt===word.index || word.index===verse.words.length-1 && opts.mode==="stop";
    const movedCarrier=!!carrier && existing.some(a=>a.rule==="naql"&&a.range[0]<=carrier.start&&a.range[1]>=carrier.end);
    const originalVowel=carrier?.vowel ?? (movedCarrier ? source?.[0]?.vowel : undefined);
    const longAfterQat = carrier?.base===ALEF && source && HAMZA_FAMILY.has(source[0]?.base??-1) &&
      (originalVowel==="kasra" && madd?.base===YEH || originalVowel==="damma" && madd?.base===WAW) &&
      source[0]?.vowel===originalVowel && (source[1]?.base===madd?.base || madd?.base===YEH && source[1]?.base===SMALL_YEH || madd?.base===WAW && source[1]?.base===SMALL_WAW) && !madd?.vowel && !madd?.shadda &&
      !!next && !next.shadda && !HAMZA_FAMILY.has(next.base) && !!source[2] && !source[2].shadda && !source[2].sukun;
    if(longAfterQat && madd && !existing.some(a=>(a.rule.startsWith("madd-")||a.rule==="silent")&&a.range[0]<=madd.start&&madd.start<a.range[1])){
      if(stopped && source.length===3)continue; // a final consonant made sākin needs the stop rule
      const confirmed=source[2]?.base===next?.base && !!(source[2]?.vowel || source[2]?.tanwin);
      const name={arabic:"مد البدل",transliteration:"madd badal",english:"substitute lengthening"};
      out.push({rule:"madd-badal",name,range:[madd.start,madd.end],
        trigger:{letters:chars.slice(madd.start,madd.end).join(""),description:name.english},
        derivation:"the aligned original qaṭʿ hamzah is followed by a long vowel; that vowel retains the badal lengths after naql",
        citation:{text:"shatibiyyah",lines:[171,172,226]},waqfDependent:false,confidence:confirmed?"certain":"flagged",counts:choices.badal,
        wajh:{selected:`${choices.badal} ḥarakāt`,options:availableBadal(choices).map(n=>`${n} ḥarakāt`)},tahrirat:TAHRIRAT_SOURCE});
      continue;
    }
    if(carrier?.base!==ALEF || carrier.vowel || madd?.base!==DAGGER_ALIF || !next || !source ||
       !HAMZA_FAMILY.has(source[0]?.base ?? -1) || source[0]?.vowel!=="fatha" || source[1]?.base!==ALEF ||
       !source[2] || source[2].shadda || next.shadda || source[2].sukun || HAMZA_FAMILY.has(source[2].base)) continue;
    if(stopped && source.length===3)continue; // stop-induced sukūn needs the combined-cause rule
    // The interrogative hamzah before hamzat al-waṣl is no badal; softened, it leaves no long vowel (193).
    if(existing.some(a=>(a.rule.startsWith("madd-")||a.rule==="hamzatayn-kalima")&&a.range[0]<=madd.start&&madd.start<a.range[1]))continue;
    const name={arabic:"مد البدل",transliteration:"madd badal",english:"substitute lengthening"};
    out.push({rule:"madd-badal",name,range:[madd.start,madd.end],
      trigger:{letters:chars.slice(madd.start,madd.end).join(""),description:name.english},
      derivation:"the aligned original begins with hamzah followed by long alif; the written carrier and dagger alif represent that badal",
      citation:{text:"shatibiyyah",lines:[171,172]},waqfDependent:false,
      confidence:source[2]?.base===next.base && !!(source[2]?.vowel || source[2]?.tanwin)?"certain":"flagged",counts:choices.badal,
      wajh:{selected:`${choices.badal} ḥarakāt`,options:availableBadal(choices).map(n=>`${n} ḥarakāt`)},tahrirat:TAHRIRAT_SOURCE});
  }
  return out;
}

/** Distinguish long alif after an article's transferred hamzah from the
 * visually similar short-vowel hamzah seat, using the aligned original. */
export function alignedArticleBadal(verse:TokenizedVerse, opts:AnnotateOptions, choices:Choices, existing:readonly Annotation[]):Annotation[] {
  const out:Annotation[]=[], chars=[...verse.text];
  const canonical=(base:number)=>[HAMZAT_WASL,ALEF_HAMZA_ABOVE,ALEF_HAMZA_BELOW].includes(base)?ALEF:base;
  for(const word of verse.words){
    const source=opts.alignedSourceWords?.[word.index]?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
    const target=word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
    if(!source || source.length!==target.length+1)continue;
    for(let i=0;i+4<source.length;i++){
      const initial=target[i],lam=target[i+1],madd=target[i+2],next=target[i+3];
      if(source[i]?.base!==HAMZAT_WASL || source[i+1]?.base!==LAM || !HAMZA_FAMILY.has(source[i+2]?.base??-1) ||
        source[i+2]?.vowel!=="fatha" || source[i+3]?.base!==ALEF || initial?.base!==ALEF ||
        lam?.base!==LAM || lam.vowel!=="fatha" || madd?.base!==ALEF || madd.vowel || !next || next.shadda || source[i+4]?.shadda)continue;
      if(source.slice(0,i).some((l,j)=>canonical(l.base)!==canonical(target[j]!.base)) ||
         source.slice(i+4).some((l,j)=>canonical(l.base)!==canonical(target[i+3+j]!.base)))continue;
      if(existing.some(a=>a.rule.startsWith("madd-")&&a.range[0]<=madd.start&&madd.start<a.range[1]))continue;
      const stopped=opts.stopAt===word.index || word.index===verse.words.length-1 && opts.mode==="stop";
      if(stopped && i+4===source.length-1)continue;
      const fresh=i===0 && (word.index===0&&opts.startFresh || opts.stopAt===word.index-1);
      const directLam=fresh && opts.riwayah?.startOnNaqlArticle==="lam";
      const count=directLam?2:choices.badal;
      const name={arabic:"مد البدل",transliteration:"madd badal",english:"substitute lengthening"};
      out.push({rule:"madd-badal",name,range:[lam.start,madd.end],
        trigger:{letters:chars.slice(madd.start,madd.end).join(""),description:name.english},
        derivation:directLam?"starting directly on the moving article lām restricts this length to two counts":"the aligned article contains an original hamzah followed by long alif; after naql the long alif remains",
        citation:{text:"shatibiyyah",lines:[171,172,226,233]},waqfDependent:false,
        confidence:!!(source[i+4]?.vowel || source[i+4]?.tanwin)?"certain":"flagged",counts:count,
        wajh:{selected:`${count} ḥarakāt`,options:directLam?["2 ḥarakāt"]:availableBadal(choices).map(n=>`${n} ḥarakāt`)},
        ...(!directLam?{tahrirat:TAHRIRAT_SOURCE}:{})});
    }
  }
  return out;
}
