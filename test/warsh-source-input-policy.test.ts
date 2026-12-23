import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { IMALA,TASHIL } from "../src/chars.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { nafiFollowingWordException } from "../src/riwayat/warsh/aligned-farsh.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("does not use orthographic hint fields from aligned source words",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))),tanzil=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
  }
  for(const [surah,ayah] of [[2,5],[3,15],[3,167],[3,193],[4,18],[9,28],[12,24],[16,12],[27,21],[33,53],[37,14],[49,17]] as const){
    const text=corpus.get(surah,ayah)!,source=alignedTanzilWords(corpus,tanzil,surah,ayah,nafiFollowingWordException)!;
    const poisoned=source.map(word=>word&&({...word,letters:word.letters.map(letter=>({
      ...letter,silent:"always" as const,ortho:[IMALA,TASHIL],hints:[0x0653,0x06df,0x06e2],
    }))}));
    const followingText=corpus.get(surah,ayah+1);
    const common={riwayah:WARSH_AZRAQ,verseRef:{surah,ayah},...(followingText===undefined?{}:{followingText})};
    for(const options of [{},{mode:"stop" as const},{mode:"both" as const},{stopAt:0},{startFresh:true}]){
      const original=annotate(text,{...common,...options,alignedSourceWords:source});
      const altered=annotate(text,{...common,...options,alignedSourceWords:poisoned});
      expect(altered,`${surah}:${ayah} ${JSON.stringify(options)}`).toEqual(original);
      if(surah===3&&ayah===15&&!Object.keys(options).length)expect(original.some(x=>x.rule==="naql")).toBe(true);
      if(surah===27&&ayah===21&&!Object.keys(options).length)expect(original.some(x=>x.rule==="silent"&&x.range[0]===45&&x.confidence==="certain")).toBe(true);
      if(surah===9&&ayah===28&&!Object.keys(options).length)expect(original.some(x=>x.rule==="hamzatayn-kalimatayn"&&x.confidence==="certain")).toBe(true);
      if(surah===2&&ayah===5&&!Object.keys(options).length)expect(original.some(x=>x.rule==="hamzatayn-kalima"&&x.confidence==="certain")).toBe(true);
    }
  }
});
