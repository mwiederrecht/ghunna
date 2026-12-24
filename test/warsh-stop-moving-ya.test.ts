import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("lengthens a formerly moving final yāʾ after kasrah only at the stop",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a] of [[20,13],[20,39],[20,86]] as const){
    const get=(mode:"continue"|"stop"|"both")=>{
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,mode}),w=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!, y=w.letters.at(-1)!;
      return v.annotations.filter(x=>x.rule==="madd-tabii"&&x.range[0]===y.start);
    };
    expect(get("continue")).toEqual([]);
    expect(get("stop").map(x=>x.counts)).toEqual([2]);
    expect(get("both").map(x=>[x.counts,x.appliesIn])).toEqual([[2,"waqf"]]);
  }
});
