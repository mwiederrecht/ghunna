/** Reference-only audit of the raw global alignment. No corpus text is emitted. */
import { readFileSync } from "node:fs";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { alignedTanzilWords, alignmentTargetText } from "../../src/riwayat/common/verse-alignment.js";
import { nafiFollowingWordException } from "../../src/riwayat/warsh/aligned-farsh.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { WARSH_FARSH_WORD_DIFFERENCES, WARSH_ORTHOGRAPHIC_GAPS, WARSH_WORD_DIVISION_DIFFERENCES } from "./warsh-farsh-alignment.js";

type Indexed = { ayah:number; index:number; word:Word };
const files = {
  warsh:"vendor/riwayat/kfgqpc/warsh/warshData_v10.json",
  qaloon:"vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json",
  shouba:"vendor/riwayat/kfgqpc/shouba/ShoubaData08.json",
  doori:"vendor/riwayat/kfgqpc/doori/DooriData_v09.json",
  soosi:"vendor/riwayat/kfgqpc/soosi/SoosiData09.json",
} as const;
const tanzil = new Map<string,string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const [s,a,text] = line.split("|"); if (s && a && text) tanzil.set(`${s}|${a}`,text);
}
for (const [name,path] of Object.entries(files)) {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const counts={exact:0,weak:0,unmatched:0,rawRecoveredByApi:0,unmatchedFarsh:0,unmatchedDivision:0,unmatchedOrthographic:0,unmatchedUnclassified:0,splitJoinCandidates:0,unanchored:0,unanchoredExact:0,unanchoredWeak:0,apiUnaligned:0,apiFarsh:0,apiDivision:0,apiOrthographic:0,apiUnclassified:0,differentVerseNumber:0};
  const unmatched:string[]=[], unanchored:string[]=[], apiUnaligned:string[]=[], splitJoinCandidates:string[]=[];
  const gapDetails:Array<{ref:string;kind:string;hafs:readonly string[];shatibiyyah?:string}>=[];
  const farsh=new Map(WARSH_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const orthography=new Map<string,(typeof WARSH_ORTHOGRAPHIC_GAPS)[number]>(WARSH_ORTHOGRAPHIC_GAPS.map(x=>[x.target,x]));
  const divisions=new Map(WARSH_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  for(let surah=1;surah<=114;surah++) {
    const target:Indexed[]=[],source:Indexed[]=[];
    for(let ayah=1;;ayah++) { const text=corpus.get(surah,ayah); if(text===undefined)break;
      // The Kufan editions use U+06E1 for sukūn and extra pause marks.
      // These source-only normalizations mirror independent-ibdal.ts; they
      // are not passed to the annotation engine.
      for(const word of tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words)target.push({ayah,index:word.index,word}); }
    for(let ayah=1;;ayah++) { const text=tanzil.get(`${surah}|${ayah}`); if(text===undefined)break;
      for(const word of tokenize(text).words)source.push({ayah,index:word.index,word}); }
    const pairs=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    // Only report a candidate when concatenated normalized letters agree
    // between exact anchors. This is not a cited textual adjudication.
    for(let start=0;start<pairs.length;) {
      if(pairs[start]){start++;continue;}
      let end=start+1;while(end<pairs.length&&!pairs[end])end++;
      const left=pairs[start-1],right=pairs[end];
      if(left?.strength==="exact"&&right?.strength==="exact") {
        const sourceStart=left.sourceIndex+1,sourceEnd=right.sourceIndex;
        if(sourceEnd-sourceStart!==end-start&&sourceEnd>sourceStart&&
          target.slice(start,end).map(x=>tanwinSkeleton(x.word)).join("")===
          source.slice(sourceStart,sourceEnd).map(x=>tanwinSkeleton(x.word)).join("")) {
          for(const entry of target.slice(start,end))splitJoinCandidates.push(`${surah}:${entry.ayah}:${entry.index}`);
          counts.splitJoinCandidates+=end-start;
        }
      }
      start=end;
    }
    let last=-1;
    for(let i=0;i<target.length;i++) {
      const pair=pairs[i],word=target[i]!,ref=`${surah}:${word.ayah}:${word.index}`;
      const apiWord=alignedTanzilWords(corpus,tanzil,surah,word.ayah,
        name==="warsh"||name==="qaloon"?nafiFollowingWordException:undefined)?.[word.index];
      const f=name==="warsh"?farsh.get(ref):undefined;
      const d=name==="warsh"?divisions.get(ref):undefined;
      const o=name==="warsh"?orthography.get(ref):undefined;
      if(!apiWord){
        counts.apiUnaligned++;apiUnaligned.push(ref);
        if(f||d?.kind==="farsh-and-division")counts.apiFarsh++;
        else if(d)counts.apiDivision++;
        else if(o)counts.apiOrthographic++;
        else counts.apiUnclassified++;
      }
      if(!pair){
        counts.unmatched++;unmatched.push(ref);
        if(apiWord){counts.rawRecoveredByApi++;continue;}
        if(f){counts.unmatchedFarsh++;gapDetails.push({ref,kind:"farsh",hafs:[f.hafs],shatibiyyah:f.shatibiyyah});}
        else if(d){
          if(d.kind==="farsh-and-division")counts.unmatchedFarsh++;else counts.unmatchedDivision++;
          gapDetails.push({ref,kind:d.kind,hafs:d.hafs,...(d.shatibiyyah?{shatibiyyah:d.shatibiyyah}:{})});
        }
        else if(o){counts.unmatchedOrthographic++;gapDetails.push({ref,kind:o.kind,hafs:[o.hafs],...("shatibiyyah" in o?{shatibiyyah:o.shatibiyyah}:{})});}
        else counts.unmatchedUnclassified++;
        continue;
      }
      if(pair.sourceIndex<=last)throw new Error(`Non-monotonic alignment at ${ref}`);
      last=pair.sourceIndex; counts[pair.strength]++;
      if(source[pair.sourceIndex]!.ayah!==word.ayah)counts.differentVerseNumber++;
      const left=pairs[i-1],right=pairs[i+1];
      const l=left?.strength==="exact"&&left.sourceIndex===pair.sourceIndex-1;
      const r=right?.strength==="exact"&&right.sourceIndex===pair.sourceIndex+1;
      if(!(pair.strength==="exact"?l||r:l&&r)){
        counts.unanchored++;
        counts[pair.strength==="exact"?"unanchoredExact":"unanchoredWeak"]++;
        unanchored.push(ref);
      }
    }
  }
  // --sites gives references for follow-up; it does not assert a cause.
  console.log(JSON.stringify({recitation:name,verses:corpus.size,counts,
    ...(process.argv.includes("--sites")?{unmatched,unanchored,apiUnaligned,splitJoinCandidates,gapDetails}:{})}));
}
