import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("softens the second hamzah after naql of the first in a-innakum",()=>{
  const v=annotateVerse(41,8,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words[1]!, second=word.letters[1]!;
  expect(v.annotations.some(x=>x.rule==="naql"&&x.range[1]>=word.letters[0]!.end)).toBe(true);
  expect(v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===second.start)?.wajh?.selected).toBe("tashil");
  expect(v.annotations.some(x=>x.rule==="hamzat-wasl"&&x.range[0]===word.start)).toBe(false);
});
it.skipIf(!corpus)("names the two-count length of a substituted second hamzah before a moving sound",()=>{
  for(const [s,a,index] of [[4,43,27],[5,7,29],[7,32,5]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const w=tokenize(v.text,{profile:"kfgqpc"}).words[index]!;
    expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===w.start&&x.counts===2&&x.wajh?.selected==="ibdal")).toBe(true);
    const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:index-1});
    expect(stop.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===w.start)).toBe(false);
    const softened=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,doubleHamzaWords:"tashil"},corpus:corpus!});
    expect(softened.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===w.start)).toBe(false);
  }
});
it.skipIf(!corpus)("recognizes two open hamzahs in a-attakhidhu without a false lāzim on tashīl",()=>{
  for(const selected of ["ibdal","tashil"] as const){
    const v=annotateVerse(36,22,{riwayah:{...WARSH_AZRAQ,doubleHamzaFath:selected},corpus:corpus!});
    const first=tokenize(v.text,{profile:"kfgqpc"}).words[0]!, alif=first.letters[1]!;
    expect(v.annotations.some(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===alif.start&&x.wajh?.selected===selected)).toBe(true);
    expect(v.annotations.filter(x=>x.rule.startsWith("madd-lazim-")&&x.range[0]===alif.start)).toHaveLength(selected==="ibdal"?1:0);
  }
  // Āmannā has an original badal alif, not an interrogative hamzah pair.
  const v=annotateVerse(2,7,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("ءَامَنَّا"))!;
  expect(word).toBeDefined();
  expect(v.annotations.some(x=>x.rule==="hamzatayn-kalima"&&x.range[0]>=word.start&&x.range[0]<word.end)).toBe(false);
});
