import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("identifies ʿaynī before the hamzah in the next verse",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const get=(mode:"continue"|"stop"|"both")=>annotateVerse(20,39,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations.filter(x=>x.rule==="ya-idafah"&&x.citation.lines.includes(886));
  expect(get("continue").map(x=>x.wajh?.selected)).toEqual(["fath"]);
  expect(get("stop").map(x=>x.wajh?.selected)).toEqual(["sukun"]);
  const both=get("both");
  expect(both).toHaveLength(1);
  expect([both[0]?.contexts?.wasl.wajh?.selected,both[0]?.contexts?.waqf.wajh?.selected]).toEqual(["fath","sukun"]);
  // An unrelated occurrence of the same word has no following initial hamzah.
  const near=annotateVerse(20,40,{riwayah:WARSH_AZRAQ,corpus});
  expect(near.annotations.some(x=>x.rule==="ya-idafah"&&x.citation.lines.includes(886))).toBe(false);
});
it.skipIf(!existsSync(path))("identifies li-dhikrī before the next verse's qaṭʿ hamzah",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [mode,selected] of [["continue","fath"],["stop","sukun"]] as const){
    const v=annotateVerse(20,13,{riwayah:WARSH_AZRAQ,corpus,mode});
    expect(v.annotations.some(x=>x.rule==="ya-idafah"&&x.citation.lines.includes(886)&&x.wajh?.selected===selected)).toBe(true);
  }
});
