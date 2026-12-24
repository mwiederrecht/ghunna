import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenize, type Word } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignWords } from "../src/riwayat/common/word-alignment.js";
import { alignedTanzilWords, alignmentTargetText } from "../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
import { WARSH_FARSH_WORD_DIFFERENCES, WARSH_ORTHOGRAPHIC_GAPS, WARSH_WORD_DIVISION_DIFFERENCES } from "../tools/riwayat/warsh-farsh-alignment.js";

const warshPath="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
/** Folder holding poem.md, al-Shatibiyyah with one numbered line per verse ("1: …"). */
const poemPath=process.env.GHUNNA_SOURCES?`${process.env.GHUNNA_SOURCES}/poem.md`:undefined;
type Entry = {ref:string;word:Word};

it("has unique cited farsh and explicit split/join groups",()=>{
  const targets=WARSH_FARSH_WORD_DIFFERENCES.map(x=>x.target);
  expect(new Set(targets).size).toBe(targets.length);
  expect(targets).toHaveLength(106);
  for(const entry of WARSH_FARSH_WORD_DIFFERENCES){
    const [first,last=first]=entry.shatibiyyah.split("-").map(Number);
    expect(first).toBeGreaterThanOrEqual(445);expect(last).toBeLessThanOrEqual(1120);
    expect(entry.target).toMatch(/^\d+:\d+:\d+$/u);expect(entry.hafs).toMatch(/^\d+:\d+:\d+$/u);
  }
  expect(WARSH_WORD_DIVISION_DIFFERENCES.every(x=>x.target.length!==x.hafs.length)).toBe(true);
  expect(WARSH_WORD_DIVISION_DIFFERENCES.filter(x=>x.kind==="farsh-and-division").map(x=>x.shatibiyyah)).toEqual(["1010-1011"]);
});

it.skipIf(!poemPath||!existsSync(poemPath))("cites numbered lines that exist in the poem",()=>{
  const poem=readFileSync(poemPath!,"utf8");
  for(const entry of WARSH_FARSH_WORD_DIFFERENCES)for(const n of entry.shatibiyyah.split("-"))
    expect(poem,`${entry.target}: line ${n}`).toMatch(new RegExp(`^${n}: `,"mu"));
});

it.skipIf(!existsSync(warshPath))("accounts for every still-unaligned Warsh word",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
  const tanzil=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,t]=line.split("|");if(s&&a&&t)tanzil.set(`${s}|${a}`,t);
  }
  const explanations=new Map<string,readonly string[]>();
  for(const entry of WARSH_FARSH_WORD_DIFFERENCES)explanations.set(entry.target,[entry.hafs]);
  for(const entry of WARSH_ORTHOGRAPHIC_GAPS)explanations.set(entry.target,[entry.hafs]);
  for(const group of WARSH_WORD_DIVISION_DIFFERENCES)for(const ref of group.target)explanations.set(ref,group.hafs);
  const missing:string[]=[],seen=new Set<string>();
  for(let surah=1;surah<=114;surah++){
    const target:Entry[]=[],source:Entry[]=[];
    for(let ayah=1;;ayah++){
      const text=corpus.get(surah,ayah);if(text===undefined)break;
      for(const word of tokenize(alignmentTargetText(text),{profile:"kfgqpc"}).words)target.push({ref:`${surah}:${ayah}:${word.index}`,word});
    }
    for(let ayah=1;;ayah++){
      const text=tanzil.get(`${surah}|${ayah}`);if(text===undefined)break;
      for(const word of tokenize(text).words)source.push({ref:`${surah}:${ayah}:${word.index}`,word});
    }
    const pairs=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    const sourceIndex=new Map(source.map((entry,index)=>[entry.ref,index]));
    for(let i=0;i<target.length;i++){
      const ref=target[i]!.ref,listed=explanations.get(ref),pair=pairs[i];
      const ayah=Number(ref.split(":")[1]);
      if(alignedTanzilWords(corpus,tanzil,surah,ayah,NAFI_ALIGNMENT_POLICY)?.[target[i]!.word.index])continue;
      if(pair){
        if(listed){expect(listed).toEqual([source[pair.sourceIndex]!.ref]);seen.add(ref);}
        else missing.push(ref);
        continue;
      }
      if(!listed){missing.push(ref);continue;}
      seen.add(ref);
      let left=i-1,right=i+1;while(left>=0&&!pairs[left])left--;while(right<pairs.length&&!pairs[right])right++;
      const lo=left>=0?pairs[left]!.sourceIndex:-1,hi=right<pairs.length?pairs[right]!.sourceIndex:source.length;
      const grouped=WARSH_WORD_DIVISION_DIFFERENCES.some(x=>x.target.includes(ref));
      for(const sourceRef of listed){
        const index=sourceIndex.get(sourceRef);
        expect(index,`${ref} → ${sourceRef}`).toBeDefined();
        // A split target may share the raw pair of the next target word.
        expect(index!,ref).toBeGreaterThan(lo);
        if(grouped)expect(index!,ref).toBeLessThanOrEqual(hi);else expect(index!,ref).toBeLessThan(hi);
      }
    }
  }
  expect(missing).toEqual([]);
  expect(seen.size).toBe(116);
  for(const entry of WARSH_FARSH_WORD_DIFFERENCES)expect(seen.has(entry.target),entry.target).toBe(true);
}, 60_000);
