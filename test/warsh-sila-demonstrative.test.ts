import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "distinguishes the feminine demonstrative from hāʾ al-kināyah and preserves its vowel",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,offset] of [[6,139,17],[9,125,81],[17,72,21],[4,77,129]] as const){
      const verse=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
      const word=tokenize(verse.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
      const inWord=verse.annotations.filter(x=>x.range[0]>=word.start&&x.range[0]<word.end);
      expect(inWord.some(x=>x.rule==="sila-ha-kinayah"),`${s}:${a}`).toBe(false); // feminine demonstrative, not masculine pronoun
      expect(inWord.some(x=>x.rule==="madd-munfasil"||x.rule==="madd-tabii"),`${s}:${a}`).toBe(true);
      const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index});
      expect(stopped.annotations.some(x=>x.rule==="sila-ha-kinayah"&&x.range[0]>=word.start&&x.range[0]<word.end),`${s}:${a}`).toBe(false);
      expect(stopped.annotations.some(x=>x.rule==="madd-munfasil"&&x.range[0]>=word.start&&x.range[0]<word.end),`${s}:${a}`).toBe(false);
    }
    for(const [s,a,offset] of [[2,25,320],[2,26,100],[2,66,31],[27,28,36]] as const){
      const verse=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
      const ann=verse.annotations.find(x=>x.rule==="sila-ha-kinayah"&&x.range[0]===offset);
      expect(ann,`${s}:${a}`).toBeDefined();
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      if(s===27)expect(ann?.citation.lines).toContain(161);
      const word=tokenize(verse.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
      const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index});
      expect(stopped.annotations.some(x=>x.rule==="sila-ha-kinayah"&&x.range[0]===offset),`${s}:${a}`).toBe(false);
    }
  });
