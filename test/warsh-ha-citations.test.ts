import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "cites the specific readings of arjih and yattaqihi",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,key,lines] of [[7,110,"ارجه",[166,167]],[26,35,"ارجه",[166,167]],[24,50,"ويتقه",[161,162]]] as const){
      const v=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>tanwinSkeleton(w)===key)!;
      expect(word,`${s}:${a}`).toBeDefined();
      const link=v.annotations.find(x=>x.rule==="sila-ha-kinayah"&&x.range[0]>=word.start&&x.range[0]<word.end);
      expect(link?.confidence).toBe("certain");
      for(const line of lines)expect(link?.citation.lines).toContain(line);
      const stopped=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ,stopAt:word.index});
      expect(stopped.annotations.some(x=>x.rule==="sila-ha-kinayah"&&x.range[0]>=word.start&&x.range[0]<word.end)).toBe(false);
    }
    // A normal pronoun hāʾ has the general citation, not the arjih exception.
    const near=annotateVerse(2,16,{corpus,riwayah:WARSH_AZRAQ}).annotations.find(x=>x.rule==="sila-ha-kinayah");
    expect(near).toBeDefined();
    expect(near?.citation.lines).not.toContain(166);
  });
