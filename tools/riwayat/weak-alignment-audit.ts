/** Cross-check weak word positions against an independently supplied Ḥafṣ
 * edition. This is a diagnostic: a matching Ḥafṣ position does not by itself
 * adjudicate a Warsh farsh difference. No corpus text is emitted. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { BEH } from "../../src/chars.js";
import { tokenize,type Word } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignmentTargetText } from "../../src/riwayat/common/verse-alignment.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { independentHafsMatches,normalizeHafsEvidenceText } from "./independent-ibdal.js";
import { compareHafsSources } from "./alignment-ledger.js";
import { WARSH_FARSH_WORD_DIFFERENCES, WARSH_WEAK_NAMED_DIFFERENCES } from "./warsh-farsh-alignment.js";

type Indexed={ayah:number;word:Word};
type Status="exact"|"iqlab-sign"|"maddah-sign"|"both-signs"|"unavailable"|"different-verse"|"different-position"|"segmentation"|"source-difference"|"neighbor-difference";
export interface WeakAlignmentAudit {
  counts:Record<Status,number>;
  verified:Array<{ref:string;source:string;independent:string;status:Status;shatibiyyah?:string}>;
  issues:Array<{ref:string;source:string;independent?:string;status:Status}>;
}

/** Check every raw weak pair bounded by immediately adjacent exact pairs.
 * The independently aligned Ḥafṣ word must have the same Kufan verse and
 * position; the two editions' source features and neighbors must agree.
 * Tanzil prefixes four basmalah words to most first verses; identify that
 * prefix against its own 1:1 and adjust positions only when lengths agree. */
export function weakAlignmentAudit(includeAdjacentWeak=false):WeakAlignmentAudit {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
  const independent=independentHafsMatches(corpus),tanzil=new Map<string,string>(),hafs=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}:${a}`,text);
  }
  for(const row of JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json","utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
    hafs.set(`${row.sora}:${row.aya_no}`,normalizeHafsEvidenceText(row.aya_text));
  const basmala=tokenize(tanzil.get("1:1")!).words.map(tanwinSkeleton);
  const hafsBasmala=tokenize(hafs.get("1:1")!,{profile:"kfgqpc"}).words;
  const counts:Record<Status,number>={exact:0,"iqlab-sign":0,"maddah-sign":0,"both-signs":0,unavailable:0,"different-verse":0,"different-position":0,segmentation:0,"source-difference":0,"neighbor-difference":0};
  const issues:WeakAlignmentAudit["issues"]=[],verified:WeakAlignmentAudit["verified"]=[];
  const namedDifferences=new Map([...WARSH_FARSH_WORD_DIFFERENCES,...WARSH_WEAK_NAMED_DIFFERENCES]
    .map(entry=>[entry.target,entry]));
  for(let surah=1;surah<=114;surah++){
    const target:Indexed[]=[],source:Indexed[]=[],verses=new Map<number,{tanzil:readonly Word[];hafs:readonly Word[];offset:number|undefined}>();
    for(let ayah=1;;ayah++){
      const text=corpus.get(surah,ayah);if(text===undefined)break;
      for(const word of tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words)target.push({ayah,word});
    }
    for(let ayah=1;;ayah++){
      const text=tanzil.get(`${surah}:${ayah}`),other=hafs.get(`${surah}:${ayah}`);if(text===undefined||other===undefined)break;
      const t=tokenize(text).words,h=tokenize(other,{profile:"kfgqpc"}).words;
      for(const word of t)source.push({ayah,word});
      let offset:number|undefined;
      if(t.length===h.length)offset=0;
      else if(ayah===1&&surah!==1&&t.length===h.length+basmala.length&&
        t.slice(0,basmala.length).every((word,i)=>tanwinSkeleton(word)===basmala[i]))offset=basmala.length;
      verses.set(ayah,{tanzil:t,hafs:h,offset});
    }
    // Source hints at a verse end can describe joining the next verse or,
    // where present, the next sūrah's basmalah. This checks only the two
    // editions' source spelling; it does not select an engine boundary mode.
    const followingIsBa=(ayah:number,index:number,otherIndex:number):boolean=>{
      const current=verses.get(ayah);if(!current)return false;
      const nextVerse=verses.get(ayah+1);
      const nextT=current.tanzil[index+1]??nextVerse?.tanzil[0];
      const nextH=current.hafs[otherIndex+1]??nextVerse?.hafs[0];
      if(nextT||nextH)return nextT?.letters[0]?.base===BEH&&nextH?.letters[0]?.base===BEH;
      if(index!==current.tanzil.length-1||otherIndex!==current.hafs.length-1||surah>=114)return false;
      const nextText=tanzil.get(`${surah+1}:1`);if(!nextText)return false;
      const nextWords=tokenize(nextText).words;
      return nextWords.length>=basmala.length&&nextWords.slice(0,basmala.length).every((word,i)=>tanwinSkeleton(word)===basmala[i])&&
        nextWords[0]?.letters[0]?.base===BEH&&hafsBasmala[0]?.letters[0]?.base===BEH;
    };
    const pairs=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    for(let i=0;i<target.length;i++){
      const pair=pairs[i],left=pairs[i-1],right=pairs[i+1];
      if(pair?.strength!=="weak")continue;
      const strictlyAnchored=left?.strength==="exact"&&left.sourceIndex===pair.sourceIndex-1&&
        right?.strength==="exact"&&right.sourceIndex===pair.sourceIndex+1;
      let boundedFirst=i,boundedLast=i;
      if(!strictlyAnchored){
        if(!includeAdjacentWeak)continue;
        // Check an uninterrupted weak run only if exact neighbors bound it
        // and every pair has the same source offset. This is diagnostic
        // evidence about position, not proof that a reading is unchanged.
        const offset=pair.sourceIndex-i;
        let first=i,last=i;
        while(first>0&&pairs[first-1]?.strength==="weak"&&pairs[first-1]!.sourceIndex-(first-1)===offset)first--;
        while(last+1<pairs.length&&pairs[last+1]?.strength==="weak"&&pairs[last+1]!.sourceIndex-(last+1)===offset)last++;
        if(last-first+1>3||pairs[first-1]?.strength!=="exact"||pairs[last+1]?.strength!=="exact"||
          pairs[first-1]!.sourceIndex-(first-1)!==offset||pairs[last+1]!.sourceIndex-(last+1)!==offset)continue;
        boundedFirst=first;boundedLast=last;
      }
      const item=target[i]!,original=source[pair.sourceIndex]!;
      let ind=independent.get(`${surah}:${item.ayah}`)?.[item.word.index];
      if(!ind&&includeAdjacentWeak&&!strictlyAnchored){
        // The independent matcher deliberately declines adjacent weak
        // words. Its two exact outside anchors must independently agree
        // with the corresponding Kufan source positions before the word
        // between them is checked against that edition at the same offset.
        const corroboratesAnchor=(position:number):boolean=>{
          const t=target[position],p=pairs[position];if(!t||!p)return false;
          const s=source[p.sourceIndex],match=independent.get(`${surah}:${t.ayah}`)?.[t.word.index];
          const verse=s&&verses.get(s.ayah);
          if(!s||verse?.offset===undefined)return false;
          const index=s.word.index-verse.offset,other=verse.hafs[index];
          if(!other||tanwinSkeleton(t.word)!==tanwinSkeleton(other)||
            compareHafsSources(s.word,other,followingIsBa(s.ayah,s.word.index,index))==="different")return false;
          return !match||match.ayah===s.ayah&&match.word.index===index;
        };
        const verse=verses.get(original.ayah),index=verse?.offset===undefined?undefined:original.word.index-verse.offset;
        const candidate=index===undefined?undefined:verse?.hafs[index];
        const weak=(word:Word)=>tanwinSkeleton(word).replace(/[اوي]/gu,"");
        if(candidate&&weak(item.word).length>1&&weak(item.word)===weak(candidate)&&
          corroboratesAnchor(boundedFirst-1)&&corroboratesAnchor(boundedLast+1))
          ind={ayah:original.ayah,word:candidate};
      }
      const ref=`${surah}:${item.ayah}:${item.word.index}`,sourceRef=`${surah}:${original.ayah}:${original.word.index}`;
      const v=verses.get(original.ayah);let status:Status;
      if(!ind)status="unavailable";
      else if(ind.ayah!==original.ayah)status="different-verse";
      else if(!v||v.offset===undefined)status="segmentation";
      else if(ind.word.index!==original.word.index-v.offset)status="different-position";
      else {
        const index=original.word.index,otherIndex=ind.word.index;
        const nextIsBa=followingIsBa(original.ayah,index,otherIndex);
        const comparison=compareHafsSources(original.word,ind.word,nextIsBa);
        if(comparison==="different")status="source-difference";
        else {
          status=comparison;
          for(const delta of [-1,1]){
            const t=v.tanzil[index+delta],h=v.hafs[otherIndex+delta];if(!t||!h)continue;
            const followingBa=followingIsBa(original.ayah,index+delta,otherIndex+delta);
            if(compareHafsSources(t,h,followingBa)==="different"){status="neighbor-difference";break;}
          }
        }
      }
      counts[status]++;
      if(["exact","iqlab-sign","maddah-sign","both-signs"].includes(status)&&ind){
        const named=namedDifferences.get(ref);
        if(named&&named.hafs!==sourceRef)throw new Error(`Named difference has a different source position: ${ref}`);
        verified.push({ref,source:sourceRef,independent:`${surah}:${ind.ayah}:${ind.word.index}`,status,
          ...(named?{shatibiyyah:named.shatibiyyah}:{})});
      }
      else issues.push({ref,source:sourceRef,...(ind?{independent:`${surah}:${ind.ayah}:${ind.word.index}`} : {}),status});
    }
  }
  return {counts,verified,issues};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=weakAlignmentAudit(process.argv.includes("--adjacent"));
  console.log(JSON.stringify({counts:result.counts,verified:result.verified.length,
    namedDifferences:result.verified.filter(x=>x.shatibiyyah).length,issueCount:result.issues.length,
    ...(process.argv.includes("--sites")?{verifiedSites:result.verified,issues:result.issues}:{})},null,2));
}
