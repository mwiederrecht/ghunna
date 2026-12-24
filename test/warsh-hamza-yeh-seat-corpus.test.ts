import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("covers the whole alif–kasrah hamzah–written yāʾ-seat class",async()=>{
  // Al-Nashr I:451 gives precisely these four forms in the Madanī spelling.
  const rows: {sura_no:number;aya_no:number}[]=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
  const corpus=loadRiwayahCorpus(rows),sites:string[]=[],issues:string[]=[];
  for(const [i,row] of rows.entries()){
    const text=corpus.get(row.sura_no,row.aya_no)!;
    for(const word of tokenize(text,{profile:"kfgqpc"}).words){
      const letters=word.letters,n=letters.length;if(n<4)continue;
      const before=letters[n-4]!,alif=letters[n-3]!,hamza=letters[n-2]!,ya=letters[n-1]!;
      if(before.vowel!=="fatha"||alif.base!==0x627||alif.vowel||alif.tanwin||
         hamza.base!==0x621||hamza.vowel!=="kasra"||ya.base!==0x64a||!ya.sukun||ya.vowel||ya.tanwin||ya.shadda)continue;
      const ref=`${row.sura_no}:${row.aya_no}:${word.index}`;sites.push(ref);
      for(const mode of ["continue","stop","both"] as const){
        const annotations=annotateVerse(row.sura_no,row.aya_no,{corpus,riwayah:WARSH_AZRAQ,mode}).annotations;
        if(annotations.filter(a=>a.rule==="silent"&&a.range[0]===ya.start).length!==1||
           annotations.some(a=>a.rule==="silent"&&a.range[0]===hamza.start))issues.push(`${ref}:${mode}`);
      }
    }
    if(i%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
  }
  expect(sites).toEqual(["10:15:23","16:90:5","20:128:13","42:48:10"]);
  expect(issues).toEqual([]);
},180_000);
