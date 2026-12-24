import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("lists the two established lengths for both opening ʿayn sites",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // The letter-name occurs in exactly two openings.
  for(const [s,a,offset] of [[19,1,7],[42,1,6]] as const) for(const count of [4,6] as const){
    const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,fawatihAyn:count},corpus});
    const ann=v.annotations.find(x=>x.rule==="madd-lazim-harfi-mukhaffaf"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.counts).toBe(count);
    expect(ann?.citation.lines).toContain(177);
    expect(ann?.wajh?.options).toEqual(["6 ḥarakāt","4 ḥarakāt"]);
  }
  const near=annotateVerse(20,1,{riwayah:{...WARSH_AZRAQ,fawatihAyn:4},corpus});
  expect(near.annotations.some(x=>x.rule==="madd-lazim-harfi-mukhaffaf"&&x.counts===4)).toBe(false);
});

it.skipIf(!existsSync(path))("confirms the cited maḥyāya options and the fixed-sukūn length",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // The named form occurs once in the corpus.
  for(const selected of ["sukun","fath"] as const){
    const riwayah={...WARSH_AZRAQ,mahyaya:selected}, v=annotateVerse(6,164,{riwayah,corpus});
    const ann=v.annotations.find(x=>x.rule==="ya-idafah"&&x.citation.lines.includes(413));
    expect(ann?.confidence).toBe("certain");
    expect(ann?.wajh).toEqual({selected,options:["sukun","fath"]});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=ann!.range[0]&&ann!.range[0]<w.end)!;
    const rule=selected==="sukun"?"madd-lazim-kalimi-mukhaffaf":"madd-tabii";
    const length=v.annotations.find(x=>x.rule===rule&&x.range[0]>=word.start&&x.range[0]<word.end);
    expect(length?.confidence).toBe("certain");
    expect(length?.counts).toBe(selected==="sukun"?6:2);
    const stop=annotateVerse(6,164,{riwayah,corpus,stopAt:word.index});
    expect(stop.annotations.some(x=>x.rule===(selected==="sukun"?rule:"madd-arid-lissukun")&&x.range[0]>=word.start&&x.range[0]<word.end)).toBe(true);
    const raw=[...v.text].slice(word.start,word.end).join("");
    expect(annotate(raw,{riwayah}).find(x=>x.rule==="ya-idafah"&&x.citation.lines.includes(413))?.confidence).toBe("flagged");
  }
});
