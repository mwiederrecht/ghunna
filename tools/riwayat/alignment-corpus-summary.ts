/** Reference-only audit of the raw global alignment. No corpus text is emitted. */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DAGGER_ALIF,SMALL_WAW,SMALL_YEH } from "../../src/chars.js";
import { tokenize, type Word } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { alignedTanzilWords, alignmentTargetText } from "../../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../../src/riwayat/warsh/aligned-farsh.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { WARSH_FARSH_WORD_DIFFERENCES, WARSH_ORTHOGRAPHIC_GAPS, WARSH_WORD_DIVISION_DIFFERENCES,type WordDivisionDifference } from "./warsh-farsh-alignment.js";
import { QALOON_ALIGNMENT_POLICY, QALOON_FARSH_WORD_DIFFERENCES, QALOON_WORD_DIVISION_DIFFERENCES } from "./qaloon-farsh-alignment.js";
import { SHUBAH_ALIGNMENT_POLICY,SHUBAH_FARSH_WORD_DIFFERENCES, SHUBAH_WORD_DIVISION_DIFFERENCES } from "./shubah-farsh-alignment.js";
import { DOORI_ALIGNMENT_POLICY,ABU_AMR_FARSH_WORD_DIFFERENCES,DOORI_FARSH_WORD_DIFFERENCES,SOOSI_FARSH_WORD_DIFFERENCES,ABU_AMR_WORD_DIVISION_DIFFERENCES,DOORI_WORD_DIVISION_DIFFERENCES,SOOSI_WORD_DIVISION_DIFFERENCES } from "./abu-amr-farsh-alignment.js";
import { SOOSI_ALIGNMENT_POLICY } from "./soosi-alignment.js";

type Indexed = { ayah:number; index:number; word:Word };
const files = {
  warsh:"vendor/riwayat/kfgqpc/warsh/warshData_v10.json",
  qaloon:"vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json",
  shouba:"vendor/riwayat/kfgqpc/shouba/ShoubaData08.json",
  doori:"vendor/riwayat/kfgqpc/doori/DooriData_v09.json",
  soosi:"vendor/riwayat/kfgqpc/soosi/SoosiData09.json",
} as const;
// A conservative comparison for sharing a cited Nāfiʿ farsh entry with
// Qālūn: require the same word at the same Madanī reference, including its
// vowels and doubling. Pause and outcome hints are not reading evidence.
const readableFeatures=(word:Word)=>word.letters.map(letter=>
  [letter.base,letter.vowel,letter.tanwin,letter.shadda,letter.sukun].join(":" )).join("|");
type GapDetail={ref:string;kind:string;hafs:readonly string[];shatibiyyah?:string};
type CorpusSummary={recitation:string;verses:number;counts:Record<string,number>;
  unmatched?:string[];unanchored?:string[];apiUnaligned?:string[];apiGapDetails?:GapDetail[];
  recoveredDetails?:Array<{ref:string;kind:string;hafs:string;differentVerseNumber:boolean}>;
  splitJoinCandidates?:string[];gapDetails?:GapDetail[]};

/** Summaries are reproducible from the supplied local editions; site lists
 * contain references and evidence labels, never KFGQPC corpus text. */
export function alignmentCorpusSummaries(includeSites=false,editions:readonly string[]=Object.keys(files)):CorpusSummary[] {
const warshCorpus=loadRiwayahCorpus(JSON.parse(readFileSync(files.warsh,"utf8")));
const warshForms=new Map<string,readonly Word[]>();
const citedFarshByHafs=new Map<string,Array<(typeof WARSH_FARSH_WORD_DIFFERENCES)[number]>>();
for(const entry of WARSH_FARSH_WORD_DIFFERENCES){
  const entries=citedFarshByHafs.get(entry.hafs)??[];entries.push(entry);citedFarshByHafs.set(entry.hafs,entries);
}
function citedWord(ref:string):Word|undefined {
  const [surah,ayah,index]=ref.split(":").map(Number),key=`${surah}:${ayah}`;
  let words=warshForms.get(key);
  if(!words){
    const text=warshCorpus.get(surah!,ayah!);if(text===undefined)return undefined;
    words=tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words;warshForms.set(key,words);
  }
  return words[index!];
}
const tanzil = new Map<string,string>();
for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
  const [s,a,text] = line.split("|"); if (s && a && text) tanzil.set(`${s}|${a}`,text);
}
const results:CorpusSummary[]=[];
for (const [name,path] of Object.entries(files)) {
  if(!editions.includes(name))continue;
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const counts={exact:0,weak:0,unmatched:0,rawRecoveredByApi:0,unanchoredRecoveredByApi:0,recoveredAcrossVerseNumbers:0,unmatchedFarsh:0,unmatchedDivision:0,unmatchedOrthographic:0,unmatchedUnclassified:0,splitJoinCandidates:0,unanchored:0,unanchoredExact:0,unanchoredWeak:0,apiUnaligned:0,apiFarsh:0,apiDivision:0,apiOrthographic:0,apiUnclassified:0,apiUnclassifiedExact:0,apiUnclassifiedWeak:0,apiUnclassifiedMismatch:0,apiUnclassifiedSplitCandidate:0,differentVerseNumber:0};
  const unmatched:string[]=[], unanchored:string[]=[], apiUnaligned:string[]=[], splitJoinCandidates:string[]=[];
  const gapDetails:Array<{ref:string;kind:string;hafs:readonly string[];shatibiyyah?:string}>=[];
  const apiGapDetails:Array<{ref:string;kind:string;hafs:readonly string[];shatibiyyah?:string}>=[];
  const recoveredDetails:Array<{ref:string;kind:string;hafs:string;differentVerseNumber:boolean}>=[];
  const sameNafiWord=new Set<string>();
  const farsh=new Map(WARSH_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const qaloonFarsh=new Map(QALOON_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const shubahFarsh=new Map(SHUBAH_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const abuAmrFarsh=new Map(ABU_AMR_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const dooriFarsh=new Map(DOORI_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const soosiFarsh=new Map(SOOSI_FARSH_WORD_DIFFERENCES.map(x=>[x.target,x]));
  const orthography=new Map<string,(typeof WARSH_ORTHOGRAPHIC_GAPS)[number]>(WARSH_ORTHOGRAPHIC_GAPS.map(x=>[x.target,x]));
  const divisions=new Map(WARSH_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  const qaloonDivisions=new Map(QALOON_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  const shubahDivisions=new Map(SHUBAH_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  const abuAmrDivisions=new Map(ABU_AMR_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  const dooriDivisions=new Map(DOORI_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  const soosiDivisions=new Map(SOOSI_WORD_DIVISION_DIFFERENCES.flatMap(x=>x.target.map(ref=>[ref,x] as const)));
  for(let surah=1;surah<=114;surah++) {
    const target:Indexed[]=[],source:Indexed[]=[];
    for(let ayah=1;;ayah++) { const text=corpus.get(surah,ayah); if(text===undefined)break;
      // The Kufan editions use U+06E1 for sukūn and extra pause marks.
      // These source-only normalizations mirror independent-ibdal.ts; they
      // are not passed to the annotation engine.
      const words=tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words;
      const parallelText=name==="qaloon"?warshCorpus.get(surah,ayah):undefined;
      const parallel=parallelText===undefined?undefined:tokenize(alignmentTargetText(parallelText),{profile:"kfgqpc"}).words;
      for(const word of words){
        target.push({ayah,index:word.index,word});
        const other=parallel?.[word.index];
        if(other&&readableFeatures(word)===readableFeatures(other))sameNafiWord.add(`${surah}:${ayah}:${word.index}`);
      } }
    for(let ayah=1;;ayah++) { const text=tanzil.get(`${surah}|${ayah}`); if(text===undefined)break;
      for(const word of tokenize(text).words)source.push({ayah,index:word.index,word}); }
    const pairs=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    const sourceIndex=new Map(source.map((entry,index)=>[`${surah}:${entry.ayah}:${entry.index}`,index]));
    const detectedDivisions=new Map<string,WordDivisionDifference>();
    // A global aligner can pair the second of two target words with a
    // joined source word. Recognize that division only between consecutive
    // exact anchors, with identical concatenated letters and compatible
    // written vowels/doubling; the whole source word is not fed to either
    // target token as a one-to-one correspondence.
    for(let i=1;i+2<target.length;i++){
      const before=pairs[i-1],second=pairs[i+1];
      if(pairs[i]||before?.strength!=="exact"||second?.strength!=="weak"||second.sourceIndex!==before.sourceIndex+1)continue;
      let right=i+2;
      while(right<target.length&&right-(i+2)<3&&pairs[right]?.strength==="weak"&&
        pairs[right]!.sourceIndex===second.sourceIndex+right-i-1)right++;
      const after=pairs[right];
      if(after?.strength!=="exact"||after.sourceIndex!==second.sourceIndex+right-i-1)continue;
      const firstWord=target[i]!,secondWord=target[i+1]!,original=source[second.sourceIndex];if(!original)continue;
      if(tanwinSkeleton(firstWord.word)+tanwinSkeleton(secondWord.word)!==tanwinSkeleton(original.word))continue;
      const clean=(word:Word)=>word.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
      const t=[...clean(firstWord.word),...clean(secondWord.word)],s=clean(original.word);
      if(t.length!==s.length||t.some((letter,j)=>letter.shadda!==s[j]!.shadda||
        !!letter.vowel&&!!s[j]!.vowel&&letter.vowel!==s[j]!.vowel||
        !!letter.vowel&&s[j]!.sukun||letter.sukun&&!!s[j]!.vowel))continue;
      const refs=[`${surah}:${firstWord.ayah}:${firstWord.index}`,`${surah}:${secondWord.ayah}:${secondWord.index}`];
      const group={target:refs,hafs:[`${surah}:${original.ayah}:${original.index}`],kind:"division" as const};
      for(const ref of refs)detectedDivisions.set(ref,group);
    }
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
        name==="warsh"?NAFI_ALIGNMENT_POLICY:name==="qaloon"?QALOON_ALIGNMENT_POLICY:name==="shouba"?SHUBAH_ALIGNMENT_POLICY:
          name==="soosi"?SOOSI_ALIGNMENT_POLICY:name==="doori"?DOORI_ALIGNMENT_POLICY:undefined)?.[word.index];
      const sameCitedReading=name==="warsh"||name==="qaloon"&&sameNafiWord.has(ref);
      const sourceFits=(refs:readonly string[],grouped=false):boolean=>{
        if(name==="warsh")return true;
        if(pair&&refs.length===1)return sourceIndex.get(refs[0]!)===pair.sourceIndex;
        let left=i-1,right=i+1;while(left>=0&&!pairs[left])left--;while(right<pairs.length&&!pairs[right])right++;
        const lo=left>=0?pairs[left]!.sourceIndex:-1,hi=right<pairs.length?pairs[right]!.sourceIndex:source.length;
        return refs.every(ref=>{const index=sourceIndex.get(ref);return index!==undefined&&index>lo&&(grouped?index<=hi:index<hi);});
      };
      // Other editions can share a named reading too. Require the same
      // complete consonant/vowel form as the cited Warsh word and the same
      // Kufan source reference. For a raw gap, derive that reference only
      // between exact anchors with an unchanged one-to-one source offset.
      let sourcePosition=pair?.sourceIndex;
      if(sourcePosition===undefined){
        let left=i-1,right=i+1;while(left>=0&&!pairs[left])left--;while(right<pairs.length&&!pairs[right])right++;
        if(pairs[left]?.strength==="exact"&&pairs[right]?.strength==="exact"&&
          pairs[left]!.sourceIndex-left===pairs[right]!.sourceIndex-right)
          sourcePosition=pairs[left]!.sourceIndex+i-left;
      }
      const sourceCandidate=sourcePosition===undefined?undefined:source[sourcePosition];
      const citedCandidates=sourceCandidate?citedFarshByHafs.get(`${surah}:${sourceCandidate.ayah}:${sourceCandidate.index}`):undefined;
      const sharedFarsh=citedCandidates?.find(entry=>{
        const cited=citedWord(entry.target);return cited!==undefined&&readableFeatures(cited)===readableFeatures(word.word);
      });
      const farshCandidate=(name==="qaloon"?qaloonFarsh.get(ref):name==="shouba"?shubahFarsh.get(ref):
        name==="doori"?dooriFarsh.get(ref)??abuAmrFarsh.get(ref):name==="soosi"?soosiFarsh.get(ref)??abuAmrFarsh.get(ref):undefined)??
        (sameCitedReading?farsh.get(ref):undefined)??sharedFarsh;
      const divisionCandidate=(name==="qaloon"?qaloonDivisions.get(ref):name==="shouba"?shubahDivisions.get(ref):
        name==="doori"?dooriDivisions.get(ref)??abuAmrDivisions.get(ref):
        name==="soosi"?soosiDivisions.get(ref)??abuAmrDivisions.get(ref):undefined)??(sameCitedReading?divisions.get(ref):undefined)??detectedDivisions.get(ref);
      const orthographicCandidate=sameCitedReading?orthography.get(ref):undefined;
      const f=farshCandidate&&sourceFits([farshCandidate.hafs])?farshCandidate:undefined;
      const d=divisionCandidate&&sourceFits(divisionCandidate.hafs,true)?divisionCandidate:undefined;
      const o=orthographicCandidate&&sourceFits([orthographicCandidate.hafs])?orthographicCandidate:undefined;
      if(!apiWord){
        counts.apiUnaligned++;apiUnaligned.push(ref);
        if(f||d?.kind==="farsh-and-division")counts.apiFarsh++;
        else if(d)counts.apiDivision++;
        else if(o)counts.apiOrthographic++;
        else {
          counts.apiUnclassified++;
          if(splitJoinCandidates.includes(ref))counts.apiUnclassifiedSplitCandidate++;
          else if(pair?.strength==="exact")counts.apiUnclassifiedExact++;
          else if(pair?.strength==="weak")counts.apiUnclassifiedWeak++;
          else counts.apiUnclassifiedMismatch++;
        }
        if(f)apiGapDetails.push({ref,kind:"farsh",hafs:[f.hafs],shatibiyyah:f.shatibiyyah});
        else if(d)apiGapDetails.push({ref,kind:d.kind,hafs:d.hafs,...(d.shatibiyyah?{shatibiyyah:d.shatibiyyah}:{})});
        else if(o)apiGapDetails.push({ref,kind:o.kind,hafs:[o.hafs],...("shatibiyyah" in o?{shatibiyyah:o.shatibiyyah}:{})});
        else {
          const candidate=pair?source[pair.sourceIndex]:sourceCandidate;
          apiGapDetails.push({ref,kind:splitJoinCandidates.includes(ref)?"possible word division":pair?`unresolved ${pair.strength} match`:"unresolved raw mismatch",
            hafs:candidate?[`${surah}:${candidate.ayah}:${candidate.index}`]:[]});
        }
      }
      if(!pair){
        counts.unmatched++;unmatched.push(ref);
        if(apiWord){
          counts.rawRecoveredByApi++;
          let left=i-1,right=i+1;while(left>=0&&!pairs[left])left--;while(right<pairs.length&&!pairs[right])right++;
          const lo=left>=0?pairs[left]!.sourceIndex+1:0,hi=right<pairs.length?pairs[right]!.sourceIndex:source.length;
          const match=source.slice(lo,hi).find(x=>JSON.stringify(x.word)===JSON.stringify(apiWord));
          if(!match)throw new Error(`Recovered source not found between anchors: ${ref}`);
          const moved=match.ayah!==word.ayah;if(moved)counts.recoveredAcrossVerseNumbers++;
          recoveredDetails.push({ref,kind:"global matcher gap recovered",hafs:`${surah}:${match.ayah}:${match.index}`,differentVerseNumber:moved});
          continue;
        }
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
        if(apiWord){
          const match=source[pair.sourceIndex]!;
          if(JSON.stringify(match.word)!==JSON.stringify(apiWord))throw new Error(`Recovered pair changed source position: ${ref}`);
          counts.unanchoredRecoveredByApi++;
          const moved=match.ayah!==word.ayah;if(moved)counts.recoveredAcrossVerseNumbers++;
          recoveredDetails.push({ref,kind:"anchoring failure recovered",hafs:`${surah}:${match.ayah}:${match.index}`,differentVerseNumber:moved});
        }
      }
    }
  }
  // --sites gives references for follow-up; it does not assert a cause.
  results.push({recitation:name,verses:corpus.size,counts,
    ...(includeSites?{unmatched,unanchored,apiUnaligned,apiGapDetails,recoveredDetails,splitJoinCandidates,gapDetails}:{})});
}
return results;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  for(const result of alignmentCorpusSummaries(process.argv.includes("--sites")))console.log(JSON.stringify(result));
