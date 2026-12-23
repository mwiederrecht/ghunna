/** Reference-only audit of the raw global alignment. No corpus text is emitted. */
import { readFileSync } from "node:fs";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { alignedTanzilWords, alignmentTargetText } from "../../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";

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
  const counts={exact:0,weak:0,unmatched:0,splitJoinCandidates:0,unanchored:0,unanchoredExact:0,unanchoredWeak:0,apiUnaligned:0,differentVerseNumber:0};
  const unmatched:string[]=[], unanchored:string[]=[], apiUnaligned:string[]=[], splitJoinCandidates:string[]=[];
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
      if(!alignedTanzilWords(corpus,tanzil,surah,word.ayah)?.[word.index]){counts.apiUnaligned++;apiUnaligned.push(ref);}
      if(!pair){counts.unmatched++;unmatched.push(ref);continue;}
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
    ...(process.argv.includes("--sites")?{unmatched,unanchored,apiUnaligned,splitJoinCandidates}:{})}));
}
