import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms connected madd where the aligned hamzah bears fatḥ tanwīn",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[6,55,158],[52,17,25],[69,23,26],[77,43,26]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
    for(const options of [{},{stopAt:word.index}]){
      const ann=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,...options}).annotations.find(x=>x.rule==="madd-muttasil"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      expect(ann?.counts).toBe(6);
      expect(ann?.citation.lines).toEqual([168,170]);
    }
  }
  // With no aligned original, the same inferred tanwīn is still flagged.
  const v=annotateVerse(52,17,{riwayah:WARSH_AZRAQ,corpus});
  const words=tokenize(v.text,{profile:"kfgqpc"}).words,word=words.find(w=>w.start<=25&&25<w.end)!;
  const raw=[...v.text].slice(word.start,words[word.index+1]!.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="madd-muttasil")?.confidence).toBe("flagged");
});
