import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("links the printed boundary ṣilah only when joining sūrahs",()=>{
  for(const [s,a,rule] of [[47,39,"sila-mim-jam"],[98,8,"sila-ha-kinayah"],[99,9,"sila-ha-kinayah"]] as const){
    const paused=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const joined=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,surahBoundary:"wasl"},corpus:corpus!});
    const final=joined.text.length-15;
    expect(paused.annotations.some(x=>x.rule===rule&&x.range[0]>=final)).toBe(false);
    expect(joined.annotations.some(x=>x.rule===rule&&x.range[0]>=final)).toBe(true);
  }
});
