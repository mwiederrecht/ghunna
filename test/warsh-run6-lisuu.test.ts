import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("recognizes both long vowels of li-yasūʾū",()=>{
  // The word occurs once; al-Wāfī f260 on 816–818 identifies Nāfiʿ's form.
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const mode of ["continue","stop"] as const){
    const v=annotateVerse(17,7,{riwayah:WARSH_AZRAQ,corpus,mode}),w=tokenize(v.text,{profile:"kfgqpc"}).words[11]!;
    expect(v.annotations.some(x=>x.rule==="madd-muttasil"&&x.range[0]===w.letters[2]!.start&&x.counts===6&&x.citation.lines.includes(816))).toBe(true);
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===w.letters[3]!.start)).toBe(true);
  }
  const stop=annotateVerse(17,7,{riwayah:WARSH_AZRAQ,corpus,stopAt:11});
  expect(stop.annotations.some(x=>x.rule==="madd-muttasil"&&x.citation.lines.includes(816)&&x.counts===6)).toBe(true);
  expect(annotate("لِيَسُـُٔواْ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="madd-muttasil"&&x.citation.lines.includes(816))).toBe(true);
  expect(annotate("لَا يَـُٔودُهُۥ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="madd-muttasil"&&x.citation.lines.includes(816))).toBe(false);
});
