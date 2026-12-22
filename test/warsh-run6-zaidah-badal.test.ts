import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("applies badal to the additional yāʾ after hamzah, and ordinary madd after other consonants",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // Al-Wāfī on 425 identifies duʿāʾī as the one occurrence of this form.
  const v=annotateVerse(14,42,{riwayah:WARSH_AZRAQ,corpus});
  const ya=v.annotations.find(x=>x.rule==="ya-zaidah"&&x.wajh?.selected==="ithbat")!;
  expect(ya).toBeDefined();
  expect(v.annotations.filter(x=>x.rule.startsWith("madd-")&&x.range[0]<=ya.range[0]&&x.range[1]>=ya.range[1]).map(x=>[x.rule,x.counts])).toEqual([["madd-badal",4]]);
  const stop=annotateVerse(14,42,{riwayah:WARSH_AZRAQ,corpus,mode:"stop"});
  expect(stop.annotations.some(x=>x.rule==="ya-zaidah"&&x.wajh?.selected==="hadhf")).toBe(true);
  expect(stop.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]<=ya.range[0]&&x.range[1]>=ya.range[1])).toBe(false);
  const both=annotateVerse(14,42,{riwayah:WARSH_AZRAQ,corpus,mode:"both"});
  expect(both.annotations.find(x=>x.rule==="madd-badal"&&x.range[0]<=ya.range[0]&&x.range[1]>=ya.range[1])?.appliesIn).toBe("wasl");
  for(const [s,a] of [[14,17],[22,42],[28,34]] as const){
    const x=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const y=x.annotations.find(z=>z.rule==="ya-zaidah"&&z.wajh?.selected==="ithbat")!;
    expect(y).toBeDefined();
    expect(x.annotations.some(z=>z.rule==="madd-badal"&&z.range[0]<=y.range[0]&&z.range[1]>=y.range[1])).toBe(false);
  }
});
