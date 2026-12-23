import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "./src/corpus-data.js";
import { ALEF, HAMZA_FAMILY, HAMZAT_WASL } from "./src/chars.js";
import { WARSH_AZRAQ } from "./src/riwayah.js";
import { loadRiwayahCorpus } from "./src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "./src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "./src/riwayat/common/tanwin-key.js";
import { restoredQatOnset } from "./src/riwayat/warsh/start-qat.js";
import { tokenize } from "./src/tokenizer.js";
import { annotateVerse } from "./src/verse.js";

const rows=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")) as {sura_no:number;aya_no:number}[];
const corpus=loadRiwayahCorpus(rows), source=new Map(CORPUS_LINES.split("\n").map(line => {
  const first=line.indexOf("|"), second=line.indexOf("|",first+1); return [line.slice(0,second),line.slice(second+1)] as const;
}));
const unaligned:unknown[]=[], groups:Record<string,{count:number;example:string}>={}, missingWasl:unknown[]=[], missingUnaligned:unknown[]=[];
const qatNoNaql:unknown[]=[], qatFirst:unknown[]=[], qatUnresolved:unknown[]=[], other:unknown[]=[];
let sourceWasl=0, sourceQat=0, sourceOther=0, qatRecovered=0;
for(const {sura_no:s,aya_no:a} of rows) {
  const text=corpus.get(s,a)!, words=tokenize(text,{profile:"kfgqpc"}).words, aligned=alignedTanzilWords(corpus,source,s,a);
  for(let i=0;i<words.length;i++) {
    const word=words[i]!,first=word.letters[0],original=aligned?.[i],start=original?.letters[0];
    if(first?.base!==ALEF) continue;
    const ref=`${s}:${a}:${i}`, key=tanwinSkeleton(word), before=words[i-1]&&tanwinSkeleton(words[i-1]!);
    if(!original) {
      unaligned.push({ref,key,before,vowel:first.vowel});
      const fresh=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ,...(i ? {stopAt:i-1}:{startFresh:true})});
      const onset=fresh.annotations.find(x=>x.rule==="hamzat-wasl"&&x.range[0]===first.start);
      if(!onset || onset.confidence!=="certain") missingUnaligned.push({ref,key,before,confidence:onset?.confidence});
      continue;
    }
    const sourceKey=tanwinSkeleton(original); if(sourceKey===key) continue;
    const category=start?.base===HAMZAT_WASL?"wasl":start&&HAMZA_FAMILY.has(start.base)?"qat":"other";
    if(category==="wasl") sourceWasl++; else if(category==="qat") sourceQat++; else sourceOther++;
    const groupKey=`${category}:${key}:${sourceKey}`, item=groups[groupKey]??={count:0,example:ref};item.count++;
    if(category==="other") other.push({ref,key,sourceKey,before,vowel:first.vowel});
    if(category==="wasl") {
      const fresh=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ,...(i ? {stopAt:i-1}:{startFresh:true})});
      if(!fresh.annotations.some(x=>x.rule==="hamzat-wasl"&&x.range[0]===first.start))
        missingWasl.push({ref,key,sourceKey,before,vowel:first.vowel});
    }
    if(category==="qat" && !first.vowel) {
      if(!i) {qatFirst.push({ref,key,sourceKey,before,sourceVowel:start?.vowel});continue;}
      const connected=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ});
      const naql=connected.annotations.find(x=>x.rule==="naql"&&x.range[0]<word.start&&x.range[1]===first.end);
      if(!naql) qatNoNaql.push({ref,key,sourceKey,before,sourceVowel:start?.vowel});
      else if(restoredQatOnset(word,original,words[i-1],naql)?.confidence==="certain") qatRecovered++;
      else qatUnresolved.push({ref,key,sourceKey,before,sourceVowel:start?.vowel,confidence:naql.confidence,lines:naql.citation.lines});
    }
  }
}
console.log(JSON.stringify({unaligned,missingUnaligned,sourceWasl,sourceQat,sourceOther,missingWasl,qatRecovered,qatNoNaql,qatFirst,qatUnresolved,other,
  commonVariants:Object.entries(groups).sort((a,b)=>b[1].count-a[1].count).slice(0,60)},null,2));
