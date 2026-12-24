import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("gives the stronger following-hamzah length precedence over badal",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,index,rule] of [[2,90,23,"madd-muttasil"],[2,263,11,"madd-muttasil"],[8,48,7,"madd-muttasil"],[9,64,11,"madd-munfasil"],[11,69,1,"madd-munfasil"],[12,16,0,"madd-munfasil"]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}),w=tokenize(v.text,{profile:"kfgqpc"}).words[index]!;
    const inWord=v.annotations.filter(x=>x.range[0]>=w.start&&x.range[0]<w.end);
    expect(inWord.some(x=>x.rule===rule&&x.counts===6),`${s}:${a}`).toBe(true);
    expect(inWord.some(x=>x.rule==="madd-badal"),`${s}:${a}`).toBe(false);
  }
  // Without a following hamzah, this source-aligned vowel has badal instead.
  const near=annotateVerse(6,159,{riwayah:WARSH_AZRAQ,corpus}),w=tokenize(near.text,{profile:"kfgqpc"}).words[22]!;
  expect(near.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=w.start&&x.range[1]<=w.end)).toBe(true);
});
