import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("flags the source-aligned plural al-lātī length and distinguishes singular al-latī",()=>{
  for(const [s,a,i] of [[4,15,0],[4,23,12],[4,34,21]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const words=tokenize(v.text,{profile:"kfgqpc"}).words;
    const word=words[i]!;
    const reading=v.annotations.find(x=>x.rule==="madd-tabii"&&x.range[0]>=word.start&&x.range[1]<=word.end&&x.confidence==="flagged"&&x.citation.lines.includes(387));
    expect(reading,`${s}:${a}, word ${i}, ${words.length} words`).toBeDefined();
    expect(reading?.counts).toBe(2);
  }
  const v=annotateVerse(2,23,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.citation.lines.includes(387))).toBe(false);
});
