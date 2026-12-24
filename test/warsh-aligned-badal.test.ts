import { existsSync,readFileSync } from "node:fs";
import { describe,expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
describe.skipIf(!corpus)("source-aligned initial badal",()=>{
  it("recognizes a carrier and dagger alif when the original has hamzah plus alif",()=>{
    for(const [s,a,i] of [[2,257,9],[9,76,5],[37,14,2],[54,2,2]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words[i]!;
      expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
  it("does not call the article carrier a badal",()=>{
    const v=annotateVerse(2,1,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.letters[0]?.base===0x0627)!;
    expect(word).toBeDefined();
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===word.start)).toBe(false);
  });
  it("retains original long alif after naql through the article",()=>{
    for(const [s,a,i] of [[5,108,50],[6,77,14],[9,113,6],[38,4,1],[40,17,2]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words[i]!;
      expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
  it("does not lengthen the short transferred vowel in al-arḍ",()=>{
    const v=annotateVerse(41,8,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("لَارْض"))!;
    expect(word).toBeDefined();
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(false);
  });
  it("keeps badal when the following moving consonant bears an inclined vowel",()=>{
    for(const [s,a,i] of [[7,92,11],[12,69,4],[12,99,4],[93,6,3]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words[i]!;
      expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
  it("does not replace lāzim with badal before an original shaddah",()=>{
    const v=annotateVerse(5,3,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words[15]!;
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(false);
  });
  it("retains badal of yāʾ and wāw after a transferred original hamzah",()=>{
    for(const [s,a,i] of [[5,43,33],[6,159,22],[7,38,1],[106,2,0]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words[i]!, vowel=word.letters[1]!;
      expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===vowel.start&&x.counts===4)).toBe(true);
      expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===vowel.start)).toBe(false);
    }
  });
  it("does not give three badal lengths to a vowel after starting hamzat al-waṣl",()=>{
    const v=annotateVerse(10,79,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:1});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words[2]!;
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end&&x.counts!==2)).toBe(false);
  });
  it("never lengthens the silent first wāw of ulāʾika",()=>{
    for(const [s,a] of [[2,160],[24,48],[54,43]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.letters[0]?.base===0x0627&&w.letters[1]?.base===0x0648&&w.letters[2]?.base===0x0644&&w.letters[3]?.base===0x0670)!;
      expect(word).toBeDefined();const waw=word.letters[1]!;
      expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===waw.start)).toBe(true);
      expect(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]<=waw.start&&waw.start<x.range[1])).toBe(false);
    }
  });
});
