import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { alignedTanzilWords,naqlPredecessorMatches } from "../src/riwayat/common/verse-alignment.js";
import { nafiFollowingWordException } from "../src/riwayat/warsh/aligned-farsh.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it("recovers only a matching sākin predecessor before the source qaṭʿ hamzah",()=>{
  const warsh=(s:string)=>tokenize(s,{profile:"kfgqpc"}).words[0]!;
  const source=(s:string)=>tokenize(s).words[0]!;
  const after=warsh("اَحَدٞ"),originalAfter=source("أَحَدٌ");
  expect(naqlPredecessorMatches(warsh("قُلَ"),source("قُلْ"),after,originalAfter)).toBe(true);
  expect(naqlPredecessorMatches(warsh("قُلَ"),source("قُلَ"),after,originalAfter)).toBe(false); // originally moving
  expect(naqlPredecessorMatches(warsh("قَالُواْ"),source("قَالُوا۟"),after,originalAfter)).toBe(false); // final madd, not sākin consonant
  expect(naqlPredecessorMatches(warsh("قِلَ"),source("قُلْ"),after,originalAfter)).toBe(false); // a different earlier vowel
  expect(naqlPredecessorMatches(warsh("قُلَ"),source("قُلْ"),warsh("اَلْحَقِّ"),source("ٱلْحَقِّ"))).toBe(false); // waṣl, not qaṭʿ
  expect(naqlPredecessorMatches(warsh("قُلَ"),source("قُلْ"),warsh("اَبَدٞ"),originalAfter)).toBe(false); // different following word
  expect(naqlPredecessorMatches(warsh("خَلْقاً"),source("خَلْقًا"),warsh("اٰخَرَ"),source("ءَاخَرَ"))).toBe(true); // source writes hamzah and alif separately
  expect(naqlPredecessorMatches(warsh("اَوَ"),source("أَوْ"),warsh("اٰوِے"),source("ءَاوِى"))).toBe(true); // preceding word has itself undergone naql
  expect(naqlPredecessorMatches(warsh("لَّئِنَ"),source("لَّئِنْ"),warsh("اَنجَيْتَنَا"),source("أَنجَىٰنَا"))).toBe(false);
  expect(naqlPredecessorMatches(warsh("لَّئِنَ"),source("لَّئِنْ"),warsh("اَنجَيْتَنَا"),source("أَنجَىٰنَا"),true)).toBe(true); // named farsh, Wāfī f141
  const altered=source("قُلْ");
  for(const letter of altered.letters){letter.silent="always";letter.ortho=[0x06ea,0x06ec];letter.hints=[0x06df];}
  expect(naqlPredecessorMatches(warsh("قُلَ"),altered,after,originalAfter)).toBe(true);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "recovers bounded corpus matches without extending naql past a stop",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,offset] of [[2,209,29],[2,209,48],[2,284,77],[3,83,3],[6,5,32],[6,64,101],[11,79,39],[23,14,167],[24,31,261],[28,57,107],[36,45,34],[40,28,27],[50,26,36],[112,4,26]] as const){
      const verse=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
      const ann=verse.annotations.find(x=>x.rule==="naql"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a}@${offset}`).toBe("certain");
      const word=tokenize(verse.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
      const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index});
      expect(stopped.annotations.some(x=>x.rule==="naql"&&x.range[0]===offset)).toBe(false);
    }
  });

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "keeps the cited Nāfiʿ exception outside the generic alignment and its cache",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    const source=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)source.set(`${s}|${a}`,text);
    }
    expect(alignedTanzilWords(corpus,source,6,64)?.[11]).toBeUndefined();
    expect(alignedTanzilWords(corpus,source,6,64,nafiFollowingWordException)?.[11]).toBeDefined();
    expect(alignedTanzilWords(corpus,source,6,64)?.[11]).toBeUndefined();
  });
