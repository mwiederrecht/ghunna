import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
const opts={corpus:corpus!,riwayah:WARSH_AZRAQ};
function verse(s:number,a:number){ return annotateVerse(s,a,opts); }
function get(s:number,a:number,key:string){ const v=verse(s,a), words=tokenize(v.text,{profile:"kfgqpc"}).words; const w=words.find(w=>tanwinSkeleton(w)===key); if(!w) throw new Error(`${s}:${a} ${key}: ${words.map(tanwinSkeleton).join(" ")}`); return w; }
function stopped(s:number,a:number,key:string){const w=get(s,a,key); return {w,a:annotateVerse(s,a,{...opts,stopAt:w.index}).annotations.filter(x=>x.range[0]>=w.start&&x.range[1]<=w.end)};}
describe.skipIf(!corpus)("judged stop and start regressions",()=>{
 it("does not incline a genuine long i",()=>{for(const [s,a,key] of [[18,97,"ذكري"],[20,122,"ذكري"],[23,111,"ذكري"],[38,7,"ذكري"],[6,76,"نري"],[19,25,"وقري"]] as const){const r=stopped(s,a,key);expect.soft(r.a.filter(x=>["taqlil","dhawat-al-ya"].includes(x.rule)),`${s}:${a}`).toEqual([])}});
 it("provides the stop length of sāla",()=>{const r=stopped(70,1,"سال");expect(r.a.find(x=>x.rule==="madd-arid-lissukun")?.wajh?.options).toEqual(["2 ḥarakāt","4 ḥarakāt","6 ḥarakāt"])});
 it("does not simultaneously give ordinary and stop lengths to the same substituted vowel",()=>{for(const [s,a] of [[10,15],[26,9]] as const){const r=stopped(s,a,"ايت");const arid=r.a.find(x=>x.rule==="madd-arid-lissukun");expect.soft(arid,`${s}:${a} arid`).toBeDefined();expect.soft(r.a.some(x=>x.rule==="madd-tabii"&&arid&&x.range[0]===arid.range[0]),`${s}:${a} duplicate`).toBe(false)}});
 it("retains the two-count long vowel after restarting on ulahum",()=>{const w=get(7,38,"اوليهم");const a=annotateVerse(7,38,{...opts,riwayah:{...WARSH_AZRAQ,maddBadal:2,stricterTahrirat:false},stopAt:w.index-1}).annotations.filter(x=>x.range[0]>=w.start&&x.range[1]<=w.end);expect(a.filter(x=>x.rule.startsWith("madd-")).map(x=>[x.rule,x.counts])).toContainEqual(["madd-badal",2])});
 it("gives iwad before ba for the fatḥ-tanwīn nushuran class",()=>{for(const [s,a] of [[7,56],[25,48],[27,65]] as const){const r=stopped(s,a,"نشرا");expect.soft(r.a.some(x=>x.rule==="madd-iwad"&&x.counts===2),`${s}:${a}`).toBe(true)}});
 it("inclines fatan and the yāʾ-origin alifs dropped before wasl",()=>{for(const [s,a,key] of [[21,60,"فتي"],[69,10,"طغا"],[17,1,"الاقصا"],[28,19,"اقصا"],[36,19,"اقصا"]] as const){const r=stopped(s,a,key);expect.soft(r.a.some(x=>["taqlil","dhawat-al-ya"].includes(x.rule)),`${s}:${a}`).toBe(true)}});
 it("offers both starts of al-ism",()=>{const w=get(49,11,"الاسم");for(const selected of ["lam","hamzat-wasl"] as const){const a=annotateVerse(49,11,{...opts,riwayah:{...WARSH_AZRAQ,startOnNaqlArticle:selected},stopAt:w.index-1}).annotations.find(x=>x.rule==="hamzat-wasl"&&x.range[0]===w.start);expect.soft(a?.wajh,selected).toEqual({selected,options:["hamzat-wasl","lam"]})}});
 it("offers and selects both stopped ra weights in yasr",()=>{const w=get(89,4,"يسر");for(const selected of ["tarqiq","tafkhim"] as const){const a=annotateVerse(89,4,{...opts,riwayah:{...WARSH_AZRAQ,raZaidahStop:selected},stopAt:w.index}).annotations.find(x=>(x.rule==="ra-tarqiq"||x.rule==="ra-tafkhim")&&x.range[0]>=w.start&&x.range[1]<=w.end);expect.soft(a?.wajh,selected).toEqual({selected,options:["tarqiq","tafkhim"]})}});
 it("preserves natural length in connection and with eligible rawm",()=>{
   for(const [s,a] of [[10,15],[26,9]] as const){
     const w=get(s,a,"ايت"), penult=w.letters.at(-2)!;
     const connected=verse(s,a).annotations;
     expect.soft(connected.some(x=>x.rule==="madd-tabii"&&x.range[0]===penult.start&&x.counts===2),`${s}:${a} connected`).toBe(true);
     const rawm=annotateVerse(s,a,{...opts,riwayah:{...WARSH_AZRAQ,stopVowel:"rawm"},stopAt:w.index}).annotations;
     expect.soft(rawm.some(x=>x.rule==="madd-tabii"&&x.range[0]===penult.start&&x.counts===2),`${s}:${a} rawm`).toBe(true);
     expect.soft(rawm.some(x=>x.rule==="madd-arid-lissukun"&&x.range[0]===penult.start),`${s}:${a} rawm arid`).toBe(false);
   }
 });
 it("does not infer the nushuran junction in a different context",()=>{
   const a=annotate("نُشُرَا فِي",{riwayah:WARSH_AZRAQ,stopAt:0});
   expect(a.some(x=>x.rule==="madd-iwad")).toBe(false);
 });
 it("does not emit restored qat in connection or on a wasl onset",()=>{
   expect(verse(2,48).annotations.some(x=>x.rule==="hamzat-qat")).toBe(false);
   const w=get(2,277,"اتقوا");
   const result=annotateVerse(2,277,{...opts,stopAt:w.index-1});
   expect(result.annotations.some(x=>x.rule==="hamzat-qat"&&x.range[0]===w.start)).toBe(false);
 });
 it("keeps a verse-initial qaṭʿ when a later stop is also requested",()=>{
   const v=annotateVerse(19,2,{...opts,startFresh:true,stopAt:0});
   const first=tokenize(v.text,{profile:"kfgqpc"}).words[0]!;
   expect(v.annotations.find(x=>x.rule==="hamzat-qat"&&x.range[0]===first.start)?.wajh?.selected).toBe("kasra");
 });
 it("publishes restored qat vowels at a fresh start",()=>{for(const [s,a,stopAt,vowel] of [[2,48,2,"fatha"],[2,160,5,"damma"],[19,2,-1,"kasra"],[22,37,-1,"damma"]] as const){const result=annotateVerse(s,a,{...opts,...(stopAt<0?{startFresh:true}:{stopAt})});const w=tokenize(result.text,{profile:"kfgqpc"}).words[stopAt+1]!;const ann=result.annotations.find(x=>x.rule==="hamzat-qat"&&x.range[0]===w.start);expect.soft(ann?.wajh?.selected,`${s}:${a}`).toBe(vowel)}});
});
