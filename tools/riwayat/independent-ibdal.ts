/** Source-side comparison only: the public engine never reads this corpus. */
import { readFileSync } from "node:fs";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, NOON, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../src/chars.js";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import type { RiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

type Indexed = { ayah: number; word: Word };
export type IndependentHafsMatch = { readonly ayah:number; readonly word:Word };
const clean=(w:Word)=>w.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
const canonical=(cp:number)=>cp===ALEF_MAKSURA?YEH:cp===DAGGER_ALIF||cp===HAMZAT_WASL||HAMZA_FAMILY.has(cp)?ALEF:cp;
/** The only tolerated non-hamzah base difference is a yāʾ/nūn person prefix
 * before the same substituted first radical, both with ḍammah. */
export function independentIbdalCorresponds(target:Word,source:Word,index:number):boolean {
  const t=clean(target),s=clean(source);
  if(t.length!==s.length||index<1||index>=t.length)return false;
  return t.every((letter,j)=>j===index||canonical(letter.base)===canonical(s[j]!.base)||
    j===index-1&&letter.base===NOON&&s[j]!.base===YEH&&letter.vowel==="damma"&&s[j]!.vowel==="damma");
}
function witnessedReplacement(target:Word,source:Word):boolean {
  const t=clean(target),s=clean(source);
  if(t.length!==s.length)return false;
  return t.some((letter,i)=>i>0&&[ALEF,WAW,YEH].includes(letter.base)&&
    HAMZA_FAMILY.has(s[i]!.base)&&s[i]!.sukun&&t[i-1]?.vowel===s[i-1]?.vowel&&
    independentIbdalCorresponds(target,source,i));
}
/** Normalize a Ḥafṣ edition for diagnostic comparison only. The two small
 * mīm glyphs are represented by the same hint; they are never engine input. */
export function normalizeHafsEvidenceText(text:string):string {
  return text.replace(/\s+[٠-٩]+$/u,"").replace(/\u06e1/gu,"\u0652").replace(/\u06ed/gu,"\u06e2")
    .replace(/[\u06d6-\u06e0\u06e3-\u06e4\u06e9-\u06ed]/gu,"");
}
/** Align whole sūrah streams because the supplied muṣḥafs use different
 * verse counts. No source words or text are written into the report. */
export function independentHafsMatches(corpus:RiwayahCorpus):Map<string,Array<IndependentHafsMatch|undefined>> {
  const rows=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json","utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>;
  const result=new Map<string,Array<IndependentHafsMatch|undefined>>();
  // U+06E1 is the Ḥafṣ KFGQPC sukūn glyph; the other removed signs are
  // pausing/orthographic marks. Both small-mīm glyphs are retained as the
  // same source-only hint; neither enters the public engine.
  for(let surah=1;surah<=114;surah++){
    const target:Indexed[]=[],source:Indexed[]=[];
    for(let ayah=1;;ayah++){
      const text=corpus.get(surah,ayah);if(text===undefined)break;
      for(const word of tokenize(text,{profile:"kfgqpc"}).words)target.push({ayah,word});
    }
    for(const row of rows.filter(x=>x.sora===surah))
      for(const word of tokenize(normalizeHafsEvidenceText(row.aya_text),{profile:"kfgqpc"}).words)source.push({ayah:row.aya_no,word});
    const pairs=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    for(let i=0;i<target.length;i++){
      const entry=target[i]!,left=pairs[i-1],right=pairs[i+1];let pair=pairs[i];
      const adjacent=(p:typeof pair,neighbour:typeof pair,delta:number)=>!!p&&neighbour?.strength==="exact"&&neighbour.sourceIndex===p.sourceIndex+delta;
      let anchored=!!pair&&(pair.strength==="exact"?(adjacent(pair,left,-1)||adjacent(pair,right,1)):
        (adjacent(pair,left,-1)&&adjacent(pair,right,1)));
      if(!anchored&&pair?.strength==="weak"){
        // A short sequence of changed spellings is independently located by
        // exact words on both sides only when the source offset stays fixed.
        const offset=pair.sourceIndex-i;
        let first=i,last=i;
        while(first>0&&i-first<3&&pairs[first-1]?.strength==="weak"&&pairs[first-1]!.sourceIndex-(first-1)===offset)first--;
        while(last+1<pairs.length&&last-i<3&&pairs[last+1]?.strength==="weak"&&pairs[last+1]!.sourceIndex-(last+1)===offset)last++;
        const before=pairs[first-1],after=pairs[last+1];
        if(last-first+1<=3&&before?.strength==="exact"&&after?.strength==="exact"&&
          before.sourceIndex-(first-1)===offset&&after.sourceIndex-(last+1)===offset)anchored=true;
      }
      if(!anchored&&pair){
        const earlier=pairs[i-2],earliest=pairs[i-3];
        if(!left&&earlier?.strength==="exact"&&earlier.sourceIndex===pair.sourceIndex-2){
          if(pair.strength==="weak"&&right?.strength==="exact"&&right.sourceIndex===pair.sourceIndex+1)anchored=true;
          if(pair.strength==="exact"&&earliest?.strength==="exact"&&earliest.sourceIndex===pair.sourceIndex-3)anchored=true;
        }
        if(pair.strength==="weak"&&i===target.length-1&&pair.sourceIndex===source.length-1&&
          left?.strength==="exact"&&earlier?.strength==="exact"&&
          left.sourceIndex===pair.sourceIndex-1&&earlier.sourceIndex===pair.sourceIndex-2)anchored=true;
      }
      // A short form can be omitted by the weak aligner. Recover it only
      // between exact anchors, or at stream end, and only when every other
      // letter matches and the source itself witnesses the substitution.
      if(!anchored&&left?.strength==="exact"){
        const candidate=left.sourceIndex+1;
        const bounded=[1,2,3,4,5].some(distance=>{
          const anchor=pairs[i+distance];
          return anchor?.strength==="exact"&&anchor.sourceIndex===candidate+distance&&
            Array.from({length:distance-1},(_,k)=>k+1).every(k=>!pairs[i+k]||pairs[i+k]!.sourceIndex===candidate+k);
        })||i===target.length-1&&candidate===source.length-1;
        if(bounded&&(!pair||pair.sourceIndex===candidate)&&source[candidate]&&
          witnessedReplacement(entry.word,source[candidate]!.word)){
          pair={sourceIndex:candidate,strength:"weak"};anchored=true;
        }
      }
      if(!anchored||!pair)continue;
      const key=`${surah}:${entry.ayah}`,row=result.get(key)??[];result.set(key,row);
      row[entry.word.index]=source[pair.sourceIndex];
    }
  }
  return result;
}

/** Legacy word-only view for audits that do not need source coordinates. */
export function independentHafsWords(corpus:RiwayahCorpus):Map<string,Array<Word|undefined>> {
  const result=new Map<string,Array<Word|undefined>>();
  for(const [ref,row] of independentHafsMatches(corpus))result.set(ref,row.map(match=>match?.word));
  return result;
}
