import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
function get(s:number,a:number,needle:string,mode:"continue"|"stop"="continue") {
  const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode}),cps=[...v.text];
  const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>cps.slice(w.start,w.end).join("").includes(needle));
  expect(w,`${s}:${a} ${needle}`).toBeDefined();
  return {w:w!,annotations:v.annotations.filter(x=>x.range[0]>=w!.start&&x.range[0]<w!.end)};
}
describe.skipIf(!corpus)("natural and substitute madd repairs",()=>{
  it("keeps the alif after a doubled nūn; the anā alif has a different rule",()=>{
    for(const [s,a,needle] of [[18,7,"اِنَّا"],[19,67,"أَنَّا"],[13,5,"اِنَّا"]] as const){
      const x=get(s,a,needle),last=x.w.letters.at(-1)!;
      expect(x.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]===last.start)).toBe(true);
      expect(x.annotations.some(a=>a.rule==="silent"&&a.range[0]===last.start)).toBe(false);
    }
    const x=get(11,71,"وَأَنَا"); expect(x.annotations.some(a=>a.rule==="silent"&&a.range[0]===x.w.letters.at(-1)!.start)).toBe(true);
  });
  it("recognizes small lexical wāw or yāʾ as a long vowel",()=>{
    for(const [s,a,needle] of [[2,249,"دَاوُۥدُ"],[3,77,"يَلْوُۥنَ"],[2,257,"أُحْيِۦ"]] as const){
      const x=get(s,a,needle),small=x.w.letters.find(l=>[0x06e5,0x06e6].includes(l.base))!;
      expect(x.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]===small.start)).toBe(true);
    }
    expect(get(26,94,"وَالْغَاوُۥنَ","stop").annotations.some(a=>a.rule==="madd-arid-lissukun")).toBe(true);
    expect(get(32,18,"يَسْتَوُۥنَ","stop").annotations.some(a=>a.rule==="madd-arid-lissukun")).toBe(true);
  });
  it("distinguishes ī before an inclined syllable from a yāʾ carrying that syllable",()=>{
    const dinar=get(3,74,"بِدِين۪ار"), ya=dinar.w.letters.find(l=>l.base===0x064a)!;
    expect(dinar.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]===ya.start)).toBe(true);
    const athar=get(5,48,"ءَاثٰ۪ر"), alif=athar.w.letters[1]!;
    expect(athar.annotations.some(a=>a.rule==="madd-badal"&&a.range[0]<=alif.start&&alif.start<a.range[1])).toBe(true);
    const diyar=get(2,83,"دِيٰ۪ر"), y=diyar.w.letters.find(l=>l.base===0x064a)!;
    expect(diyar.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]===y.start)).toBe(false); // yāʾ carries the following inclined ā
    expect(diyar.annotations.some(a=>a.rule==="taqlil")).toBe(true);
  });
  it("recognizes word-final badal and applies the stronger separated cause before qaṭʿ",()=>{
    for(const [s,a,needle] of [[2,60,"وَبَآءُو"],[2,89,"فَبَآءُو"],[3,112,"وَبَآءُو"]] as const){
      const x=get(s,a,needle);expect(x.annotations.some(a=>a.rule==="madd-badal"&&a.counts===4),`${s}:${a}`).toBe(true);
    }
    const nextQaṭ=get(12,16,"وَجَآءُو");
    expect(nextQaṭ.annotations.some(a=>a.rule==="madd-munfasil")).toBe(true);
    expect(nextQaṭ.annotations.some(a=>a.rule==="madd-badal")).toBe(false); // following qaṭʿ gives six counts
    const v=annotateVerse(12,16,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:nextQaṭ.w.index});
    expect(v.annotations.some(a=>a.rule==="madd-badal"&&a.range[0]>=nextQaṭ.w.start&&a.range[0]<nextQaṭ.w.end)).toBe(true);
  });
  it("distinguishes ordinary āman-tum from interrogative a-amintum",()=>{
    expect(get(2,136,"ءَامَنتُم").annotations.some(a=>a.rule==="madd-badal")).toBe(true);
    expect(get(67,17,"ءَامِنتُم").annotations.some(a=>a.rule==="madd-badal")).toBe(false);
    expect(get(67,17,"ءَامِنتُم").annotations.some(a=>a.rule==="hamzatayn-kalima"&&a.counts===2)).toBe(true);
  });
  it("reads the dagger alif in the written ribā form",()=>{
    for(const [s,a] of [[2,274],[2,275],[4,160]] as const){
      const x=get(s,a,"رِّبَوٰا");const dagger=x.w.letters.find(l=>l.base===0x0670)!;
      expect(x.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]===dagger.start)).toBe(true);
    }
  });
});
