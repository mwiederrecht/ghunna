import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { independentIbdalCorresponds } from "../tools/riwayat/independent-ibdal.js";

it("requires matching surrounding letters when comparing an independently written hamzah",()=>{
  const w=(s:string)=>tokenize(s,{profile:"kfgqpc"}).words[0]!;
  expect(independentIbdalCorresponds(w("يُوتِے"),w("يُؤْتِي"),1)).toBe(true);
  expect(independentIbdalCorresponds(w("نُوتِيهِمْ"),w("يُؤْتِيهِمْ"),1)).toBe(true); // different person prefix, same root
  expect(independentIbdalCorresponds(w("نُوتِيهِمْ"),w("يَؤْتِيهِمْ"),1)).toBe(false); // prefix vowel differs
  expect(independentIbdalCorresponds(w("يُوثِے"),w("يُؤْتِي"),1)).toBe(false); // a different following radical
  expect(independentIbdalCorresponds(w("يُوتِيهِ"),w("يُؤْتِي"),1)).toBe(false); // unmatched suffix
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "marks independently corroborated first-radical substitutions certain",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,offset] of [[2,2,12],[2,84,163],[2,187,98],[4,151,111],[33,58,12]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
      expect(v.annotations.find(x=>x.rule==="ibdal-hamzah"&&x.range[0]===offset)?.confidence,`${s}:${a}`).toBe("certain");
    }
  });
