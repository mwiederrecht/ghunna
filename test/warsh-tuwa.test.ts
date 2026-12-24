import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("does not lengthen the consonantal wāw of ṭuwā",()=>{
  // The proper name occurs twice; the source vowel is shown in the aligned
  // reading, while 872–873 describe the transmitted ending.
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a] of [[20,11],[79,16]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}),w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("طُو"))!,waw=w.letters[1]!;
    expect(w).toBeDefined();
    expect(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===waw.start)).toBe(false);
  }
  // In Mūsā, the wāw itself is the long vowel and the following sīn is inclined.
  const near=annotateVerse(2,59,{riwayah:WARSH_AZRAQ,corpus}),w=tokenize(near.text,{profile:"kfgqpc"}).words.find(w=>[...near.text].slice(w.start,w.end).join("").includes("مُوس"))!;
  expect(near.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===w.letters[1]!.start&&x.counts===2)).toBe(true);
});

it.skipIf(!existsSync(path))("follows Nāfiʿ’s untanwīned Ṭuwā on both sides of each junction (872–873)",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a] of [[20,11],[79,16]] as const){
    const opts={corpus,riwayah:WARSH_AZRAQ};
    const joined=annotateVerse(s,a,opts), next=annotateVerse(s,a+1,opts);
    const end=tokenize(joined.text,{profile:"kfgqpc"}).words.at(-1)!.letters.at(-1)!;
    const ending=joined.annotations.filter(x=>x.range[0]===end.start);
    // Before wa- the alif sounds. Before idhhab it drops (335–336).
    expect(ending.map(x=>x.rule)).toEqual([s===20?"madd-tabii":"silent"]);
    if(s===20) expect(ending[0]?.counts).toBe(2);
    expect(next.annotations.some(x=>x.rule==="idgham-bighunnah"&&x.range[0]===tokenize(next.text,{profile:"kfgqpc"}).words[0]!.letters[0]!.start)).toBe(false);
    const stop=annotateVerse(s,a,{...opts,mode:"stop"});
    expect(stop.annotations.filter(x=>x.range[0]===end.start).map(x=>[x.rule,x.counts])).toEqual([["madd-tabii",2]]);
  }
});
