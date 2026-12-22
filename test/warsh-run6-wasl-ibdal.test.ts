import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("substitutes the first radical only when starting on the waṣl form",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,before] of [[2,282,14],[7,76,7],[10,79,1],[12,50,1]] as const){
    const joined=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const w=tokenize(joined.text,{profile:"kfgqpc"}).words[before+1]!, replacement=w.letters[1]!;
    // In connection the waṣl vowel is absent, so this fresh-start rule does not apply.
    expect(joined.annotations.some(x=>x.rule==="ibdal-hamzah"&&x.range[0]===replacement.start&&x.citation.lines.includes(174))).toBe(false);
    const fresh=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:before});
    expect(fresh.annotations.some(x=>x.rule==="ibdal-hamzah"&&x.range[0]===replacement.start&&x.citation.lines.includes(174))).toBe(true);
    expect(fresh.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===replacement.start&&x.counts===2)).toBe(true);
  }
});
