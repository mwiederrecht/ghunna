import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenize, type Word } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords, alignmentTargetText } from "../src/riwayat/common/verse-alignment.js";
import { alignWords } from "../src/riwayat/common/word-alignment.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { QALOON_ALIGNMENT_POLICY } from "../tools/riwayat/qaloon-farsh-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
import { normalizeHafsEvidenceText } from "../tools/riwayat/independent-ibdal.js";
import { compareHafsSources } from "../tools/riwayat/alignment-ledger.js";
import { SHUBAH_ALIGNMENT_POLICY } from "../tools/riwayat/shubah-farsh-alignment.js";
import { SOOSI_ALIGNMENT_POLICY } from "../tools/riwayat/soosi-alignment.js";
import { DOORI_ALIGNMENT_POLICY } from "../tools/riwayat/abu-amr-farsh-alignment.js";

const editions=[
  ["warsh","vendor/riwayat/kfgqpc/warsh/warshData_v10.json"],
  ["qaloon","vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json"],
  ["shubah","vendor/riwayat/kfgqpc/shouba/ShoubaData08.json"],
  ["duri","vendor/riwayat/kfgqpc/doori/DooriData_v09.json"],
  ["susi","vendor/riwayat/kfgqpc/soosi/SoosiData09.json"],
] as const;
type Entry={ayah:number;word:Word};

it.skipIf(!editions.every(([,path])=>existsSync(path)))(
  "keeps supplied source words in order and checks their normalized letters across five editions",()=>{
    const tanzil=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
    }
    const issues:string[]=[];
    for(const [name,path] of editions){
      const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
      const policy=name==="warsh"?NAFI_ALIGNMENT_POLICY:name==="qaloon"?QALOON_ALIGNMENT_POLICY:name==="shubah"?SHUBAH_ALIGNMENT_POLICY:
        name==="susi"?SOOSI_ALIGNMENT_POLICY:name==="duri"?DOORI_ALIGNMENT_POLICY:undefined;
      for(let surah=1;surah<=114;surah++){
        const target:Entry[]=[],source:Entry[]=[];
        for(let ayah=1;;ayah++){
          const text=corpus.get(surah,ayah);if(text===undefined)break;
          for(const word of tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words)target.push({ayah,word});
        }
        for(let ayah=1;;ayah++){
          const text=tanzil.get(`${surah}|${ayah}`);if(text===undefined)break;
          for(const word of tokenize(text).words)source.push({ayah,word});
        }
        const raw=alignWords(target.map(x=>x.word),source.map(x=>x.word));
        const sourcePositions=new Map<string,number[]>();
        for(let i=0;i<source.length;i++){
          const key=JSON.stringify(source[i]!.word),positions=sourcePositions.get(key)??[];
          positions.push(i);sourcePositions.set(key,positions);
        }
        let previous=-1;
        for(let i=0;i<target.length;i++){
          const item=target[i]!,matched=alignedTanzilWords(corpus,tanzil,surah,item.ayah,policy)?.[item.word.index];
          if(!matched)continue; // Gaps remain explicit; this test does not claim coverage.
          const positions=sourcePositions.get(JSON.stringify(matched))??[];
          const rawPosition=raw[i]?.sourceIndex;
          const position=rawPosition!==undefined&&rawPosition>previous&&positions.includes(rawPosition)?rawPosition:
            positions.find(index=>index>previous);
          const ref=`${name}:${surah}:${item.ayah}:${item.word.index}`;
          if(position===undefined){issues.push(`${ref}:source order`);continue;}
          previous=position;
          const a=tanwinSkeleton(item.word),b=tanwinSkeleton(source[position]!.word);
          // For positional matching only: canonicalize hamzah seats, omit
          // short signs, then ignore alif, wāw and yāʾ. This broad comparison
          // does not establish that the two recitations pronounce a word alike.
          const weak=(key:string)=>key.replace(/[اوي]/gu,"");
          // Tanzil may spell an initial long ā as standalone hamzah plus
          // alif where the other edition uses a single alif with a sign.
          const longInitial=(key:string)=>key.replace(/^اا/u,"ا");
          const citedException=(name==="warsh"||name==="qaloon")&&surah===6&&item.ayah===64&&item.word.index===11&&
            source[position]!.ayah===63&&source[position]!.word.index===11; // Shāṭibiyyah 644.
          if(a!==b&&longInitial(a)!==longInitial(b)&&(!weak(a)||weak(a)!==weak(b))&&!citedException)issues.push(`${ref}:different letters`);
        }
      }
    }
    expect(issues).toEqual([]);
  },120_000);

it.skipIf(!existsSync(editions[1][1])||!existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))(
  "anchors the exact final word after a weak predecessor at a sūrah boundary",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(editions[1][1],"utf8")));
    const source=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)source.set(`${s}|${a}`,text);
    }
    const original=tokenize(source.get("112|4")!).words;
    const rows=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json","utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>;
    const other=rows.find(row=>row.sora===112&&row.aya_no===4)!;
    const independent=tokenize(normalizeHafsEvidenceText(other.aya_text),{profile:"kfgqpc"}).words;
    expect(original.length).toBe(independent.length);
    expect(compareHafsSources(original[4]!,independent[4]!,true)).not.toBe("different");
    expect(alignedTanzilWords(corpus,source,112,4,NAFI_ALIGNMENT_POLICY)?.[4]).toEqual(original[4]);
  });

it.skipIf(!existsSync(editions[3][1])||!existsSync(editions[4][1])||!existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"))(
  "corroborates exact words next to a reading and word-division gap",()=>{
    const source=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)source.set(`${s}|${a}`,text);
    }
    const rows=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json","utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>;
    for(const [path,locations] of [[editions[3][1],[[37,16,6,16,6]]],[editions[4][1],[[16,47,7,47,7],[37,16,6,16,6],[56,50,8,47,8]]]] as const){
      const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
      for(const [surah,ayah,index,sourceAyah,sourceIndex] of locations){
        const original=tokenize(source.get(`${surah}|${sourceAyah}`)!).words;
        const row=rows.find(x=>x.sora===surah&&x.aya_no===sourceAyah)!;
        const independent=tokenize(normalizeHafsEvidenceText(row.aya_text),{profile:"kfgqpc"}).words;
        expect(original.length).toBe(independent.length);
        for(let j=Math.max(0,sourceIndex-2);j<=sourceIndex;j++)
          expect(compareHafsSources(original[j]!,independent[j]!,false),`${surah}:${sourceAyah}:${j}`).not.toBe("different");
        expect(alignedTanzilWords(corpus,source,surah,ayah)?.[index],`${surah}:${ayah}:${index}`).toEqual(original[sourceIndex]);
      }
    }
  });
