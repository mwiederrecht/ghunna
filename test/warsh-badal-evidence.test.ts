import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms badal after a source-identified transferred hamzah",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[2,48,29],[2,52,9],[4,6,76],[27,89,124]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const ann=v.annotations.find(x=>x.rule==="madd-badal"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toEqual(expect.arrayContaining([171,172,226]));
    expect(ann?.wajh?.selected).toBe("4 ḥarakāt");
    if(s===27)expect(ann?.citation.lines).toContain(943);
  }
  // The same written pair without aligned source data remains an inference.
  const v=annotateVerse(2,48,{riwayah:WARSH_AZRAQ,corpus});
  const words=tokenize(v.text,{profile:"kfgqpc"}).words, word=words.find(w=>w.start<=29&&29<w.end)!;
  const raw=[...v.text].slice(words[word.index-1]!.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="madd-badal")?.confidence).toBe("flagged");
});

it.skipIf(!existsSync(path))("confirms aligned initial and article badal without lengthening the short hamzah seat",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[2,257,69],[9,76,44],[37,14,18],[5,43,322],[6,159,180],
    [5,108,463],[6,77,110],[7,205,105],[17,21,57],[23,20,73],[93,4,5]] as const){
    const ann=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}).annotations.find(x=>x.rule==="madd-badal"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toEqual(expect.arrayContaining([171,172]));
  }
  // At an article's short hamzah seat, no length may be attributed to it.
  const near=annotateVerse(2,32,{riwayah:WARSH_AZRAQ,corpus});
  const words=tokenize(near.text,{profile:"kfgqpc"}).words;
  for(const w of words) for(const a of near.annotations.filter(x=>x.rule==="naql"&&x.range[0]>=w.start&&x.range[1]<=w.end)){
    const seat=w.letters.find(l=>l.start<a.range[1]&&l.end===a.range[1]);
    if(seat)expect(near.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===seat.start&&x.range[1]===seat.end)).toBe(false);
  }
});

it.skipIf(!existsSync(path))("lists the cited schools for both interrogative āl-āna sites",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[10,51,46],[10,91,3]] as const){
    const ann=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}).annotations.find(x=>x.rule==="madd-badal"&&x.range[0]===offset);
    expect(ann?.confidence).toBe("certain");
    expect(ann?.citation.lines).toEqual([174,193,226]);
    expect(ann?.wajh?.options).toContain("qasr-only: 2 ḥarakāt");
    expect(ann?.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt"]);
    const alternate=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,alanIbdalLength:6,alanBadal:"three-lengths"},corpus}).annotations
      .find(x=>x.rule==="madd-badal"&&x.range[0]===offset);
    expect(alternate?.wajh?.options.some(x=>x.startsWith("three-lengths:"))).toBe(true);
  }
});
