import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize,type Word } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../src/riwayat/common/word-alignment.js";
import { alignmentTargetText } from "../src/riwayat/common/verse-alignment.js";
import { ABU_AMR_FARSH_WORD_DIFFERENCES,ABU_AMR_WORD_DIVISION_DIFFERENCES } from "../tools/riwayat/abu-amr-farsh-alignment.js";

type Entry={ref:string;word:Word};
for(const [name,path] of [["al-Dūrī","vendor/riwayat/kfgqpc/doori/DooriData_v09.json"],["al-Sūsī","vendor/riwayat/kfgqpc/soosi/SoosiData09.json"]] as const)
it.skipIf(!existsSync(path))(`checks cited ${name} differences against source positions`,()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))),tanzil=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
  }
  const groups=[...ABU_AMR_FARSH_WORD_DIFFERENCES.map(x=>({target:[x.target],hafs:[x.hafs],line:x.shatibiyyah})),
    ...ABU_AMR_WORD_DIVISION_DIFFERENCES.map(x=>({target:x.target,hafs:x.hafs,line:x.shatibiyyah}))];
  const streams=new Map<number,{target:Entry[];source:Entry[];pairs:ReturnType<typeof alignWords>}>();
  for(const group of groups){
    const surah=Number(group.target[0]!.split(":")[0]);let stream=streams.get(surah);
    if(!stream){
      const target:Entry[]=[],source:Entry[]=[];
      for(let ayah=1;;ayah++){
        const text=corpus.get(surah,ayah);if(text===undefined)break;
        for(const word of tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words)target.push({ref:`${surah}:${ayah}:${word.index}`,word});
      }
      for(let ayah=1;;ayah++){
        const text=tanzil.get(`${surah}|${ayah}`);if(text===undefined)break;
        for(const word of tokenize(text).words)source.push({ref:`${surah}:${ayah}:${word.index}`,word});
      }
      stream={target,source,pairs:alignWords(target.map(x=>x.word),source.map(x=>x.word))};streams.set(surah,stream);
    }
    const positions=group.target.map(ref=>stream!.target.findIndex(x=>x.ref===ref));
    const originals=group.hafs.map(ref=>stream!.source.findIndex(x=>x.ref===ref));
    expect(positions.every(x=>x>=0),group.target.join(",")).toBe(true);
    expect(originals.every(x=>x>=0),group.hafs.join(",")).toBe(true);
    let left=Math.min(...positions)-1,right=Math.max(...positions)+1;
    while(left>=0&&!stream.pairs[left])left--;while(right<stream.pairs.length&&!stream.pairs[right])right++;
    const lo=left<0?-1:stream.pairs[left]!.sourceIndex,hi=right>=stream.pairs.length?stream.source.length:stream.pairs[right]!.sourceIndex;
    expect(originals.every(x=>x>lo&&x<hi),group.target.join(",")).toBe(true);
    if(group.line)for(const line of group.line.split("-")){
      expect(Number(line)).toBeGreaterThanOrEqual(445);expect(Number(line)).toBeLessThanOrEqual(1120);
    }
  }
},60_000);

