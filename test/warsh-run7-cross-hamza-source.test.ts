import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms ḍammah followed by fatḥah across words from aligned qaṭʿ",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a] of [[2,12],[7,99],[7,155],[33,6]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const ann=v.annotations.find(x=>x.rule==="hamzatayn-kalimatayn"&&x.wajh?.selected==="ibdal-waw"&&x.derivation.includes("fatha after damma"));
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toEqual([209,210,211,212]);
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.letters[0]?.end===ann!.range[1])!;
    expect(word.index).toBeGreaterThan(0);
    const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index-1});
    expect(stop.annotations.some(x=>x.rule==="hamzatayn-kalimatayn"&&x.range[1]===ann!.range[1])).toBe(false);
  }
  // A connecting alif does not form a pair of qaṭʿ hamzahs.
  const near=annotateVerse(1,1,{riwayah:WARSH_AZRAQ,corpus});
  expect(near.annotations.some(x=>x.rule==="hamzatayn-kalimatayn")).toBe(false);
});
