import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { existsSync,readFileSync } from "node:fs";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
describe("ʿiwaḍ after final hamzah", () => {
  it("returns two counts at the stop on inshāʾan", () => {
    const text="إِنشَآءٗ";
    expect(annotate(text,{riwayah:WARSH_AZRAQ,mode:"continue"}).some(a=>a.rule==="madd-iwad")).toBe(false);
    expect(annotate(text,{riwayah:WARSH_AZRAQ,mode:"stop"}).find(a=>a.rule==="madd-iwad")?.counts).toBe(2);
    expect(annotate(text,{riwayah:WARSH_AZRAQ,mode:"both"}).find(a=>a.rule==="madd-iwad")?.appliesIn).toBe("waqf");
  });
  it("does not apply to kasr-tanwīn", () => {
    expect(annotate("دُعَآءٖ",{riwayah:WARSH_AZRAQ,mode:"stop"}).some(a=>a.rule==="madd-iwad")).toBe(false);
  });
});
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
describe.skipIf(!corpus)("length before the stop on tanwīn fatḥ",()=>{
  it("retains the preceding natural vowel as well as ʿiwaḍ",()=>{
    for(const [s,a] of [[4,136],[4,156],[25,10],[48,11]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"stop"});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
      expect(v.annotations.some(x=>x.rule==="madd-iwad"&&x.range[0]>=word.start)).toBe(true);
      expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
  it("retains the preceding badal as well as ʿiwaḍ",()=>{
    for(const [s,a] of [[17,34],[17,36],[78,22],[78,39]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"stop"});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
      expect(v.annotations.some(x=>x.rule==="madd-iwad"&&x.range[0]>=word.start)).toBe(true);
      expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
});
