import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms the stop-induced madd in the three aligned final forms",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[37,182,36],[39,72,170],[81,29,69]] as const){
    // Check the individual ʿāriḍ readings; passage pairings are tested separately.
    const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,stricterTahrirat:false},corpus,mode:"stop"});
    const ann=v.annotations.find(x=>x.rule==="madd-arid-lissukun"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toContain(176);
    expect(ann?.wajh?.options).toEqual(["6 ḥarakāt","4 ḥarakāt","2 ḥarakāt"]);
  }
  // Without the aligned original, the lexical fallback stays flagged.
  const v=annotateVerse(37,182,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ,mode:"stop"}).find(x=>x.rule==="madd-arid-lissukun")?.confidence).toBe("flagged");
});
