import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize,type Word } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords,alignmentTargetText } from "../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { normalizeHafsEvidenceText } from "../tools/riwayat/independent-ibdal.js";
import { compareHafsSources } from "../tools/riwayat/alignment-ledger.js";
import { ALEF,DAGGER_ALIF,HAMZA_FAMILY,SMALL_WAW,SMALL_YEH,WAW,YEH } from "../src/chars.js";
import { SOOSI_ALIGNMENT_POLICY,SOOSI_WEAK_CORRESPONDENCES } from "../tools/riwayat/soosi-alignment.js";

const paths=["vendor/riwayat/kfgqpc/soosi/SoosiData09.json","vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(!paths.every(existsSync))("corroborates every explicitly recovered al-Sūsī weak word against the independent Kufan text",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(paths[0]!,"utf8"))),source=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,text]=line.split("|");if(s&&a&&text)source.set(`${s}|${a}`,text);
  }
  const hafs=new Map<string,string>();
  for(const row of JSON.parse(readFileSync(paths[1]!,"utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
    hafs.set(`${row.sora}:${row.aya_no}`,normalizeHafsEvidenceText(row.aya_text));
  expect(new Set(SOOSI_WEAK_CORRESPONDENCES.map(x=>x.target)).size).toBe(SOOSI_WEAK_CORRESPONDENCES.length);
  expect(SOOSI_WEAK_CORRESPONDENCES).toHaveLength(76);
  expect(SOOSI_WEAK_CORRESPONDENCES.filter(x=>x.kind==="ibdal").every(x=>x.shatibiyyah==="216-217")).toBe(true);
  for(const entry of SOOSI_WEAK_CORRESPONDENCES){
    const [surah,ayah,index]=entry.target.split(":").map(Number) as [number,number,number];
    const [hs,ha,hi]=entry.hafs.split(":").map(Number) as [number,number,number];
    const target=tokenize(alignmentTargetText(corpus.get(surah,ayah)!),{profile:"kfgqpc"}).words[index]!;
    const original=tokenize(source.get(`${hs}|${ha}`)!).words;
    const independent=tokenize(hafs.get(`${hs}:${ha}`)!,{profile:"kfgqpc"}).words;
    expect(original.length,entry.hafs).toBe(independent.length);
    const key=(word:Word)=>tanwinSkeleton(word),a=key(target),b=key(independent[hi]!);
    if(entry.kind==="orthography"||entry.kind==="hamzatayn")expect(a.replace(/اا/gu,"ا"),entry.target).toBe(b.replace(/اا/gu,"ا"));
    else {
      expect(a.replace(/[اوي]/gu,""),entry.target).toBe(b.replace(/[اوي]/gu,""));
      const clean=(word:Word)=>word.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
      const t=clean(target),h=clean(independent[hi]!);
      expect(t.length,entry.target).toBe(h.length);
      expect(h.some((letter,j)=>j>0&&HAMZA_FAMILY.has(letter.base)&&letter.sukun&&
        [ALEF,WAW,YEH].includes(t[j]?.base??-1)&&!t[j]?.vowel&&t[j-1]?.vowel===h[j-1]?.vowel),entry.target).toBe(true);
    }
    for(let j=Math.max(0,hi-1);j<=Math.min(original.length-1,hi+1);j++){
      const nextVerse=source.get(`${hs}|${ha+1}`),nextOther=hafs.get(`${hs}:${ha+1}`);
      const nextOriginal=original[j+1]??(nextVerse?tokenize(nextVerse).words[0]:undefined);
      const nextIndependent=independent[j+1]??(nextOther?tokenize(nextOther,{profile:"kfgqpc"}).words[0]:undefined);
      const nextIsBa=nextOriginal?.letters[0]?.base===0x628&&nextIndependent?.letters[0]?.base===0x628||
        !nextOriginal&&!nextIndependent&&hs<114&&hs+1!==9;
      expect(compareHafsSources(original[j]!,independent[j]!,nextIsBa),`${entry.hafs}:${j}`).not.toBe("different");
    }
    expect(alignedTanzilWords(corpus,source,surah,ayah,SOOSI_ALIGNMENT_POLICY)?.[index],entry.target).toEqual(original[hi]);
  }
},60_000);
