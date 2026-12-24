import { existsSync,readFileSync } from "node:fs";
import { describe,expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
describe.skipIf(!corpus)("stop forms at inter-sūrah sakt",()=>{
  it("retains the final long vowel and marks the boundary",()=>{
    for(const [s,a] of [[53,61],[79,45],[89,32],[91,15]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
      expect(v.annotations.some(x=>x.rule==="surah-boundary"&&x.wajh?.selected==="sakt")).toBe(true);
      expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(true);
    }
  });
  it("drops the added yāʾ and applies qalqalah at the sakt",()=>{
    const v=annotateVerse(50,45,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(v.annotations.some(x=>x.rule==="ya-zaidah"&&x.wajh?.selected==="hadhf")).toBe(true);
    expect(v.annotations.some(x=>x.rule==="qalqalah-kubra")).toBe(true);
    const joined=annotateVerse(50,45,{riwayah:{...WARSH_AZRAQ,surahBoundary:"wasl"},corpus:corpus!});
    expect(joined.annotations.some(x=>x.rule==="ya-zaidah"&&x.wajh?.selected==="ithbat")).toBe(true);
  });
  it("lists the two inclination readings for the heads with feminine hāʾ",()=>{
    for(const [s,a] of [[79,45],[91,15]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
      expect(v.annotations.some(x=>x.rule==="dhawat-al-ya"&&x.range[0]>=word.start&&x.wajh?.options.includes("taqlil"))).toBe(true);
    }
  });
});
