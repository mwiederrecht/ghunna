import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "./src/corpus-data.js";
import { WARSH_AZRAQ } from "./src/riwayah.js";
import { loadRiwayahCorpus } from "./src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse as baseline } from "./src/verse-baseline.tmp.js";
import { annotateVerse as current } from "./src/verse.js";
const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
const corpus=loadRiwayahCorpus(rows);
const modes=["continue","stop","both"] as const;
const counts: Record<string,{before:number;after:number}>={};
const beforeRules:Record<string,number>={}, afterRules:Record<string,number>={};
for(const [i,row] of rows.entries()) {
  if(i%100===0)await new Promise<void>(resolve=>setImmediate(resolve));
  for(const mode of modes){
    const opts={corpus,riwayah:WARSH_AZRAQ,mode};
    const old=baseline(row.sura_no,row.aya_no,opts).annotations,now=current(row.sura_no,row.aya_no,opts).annotations;
    const k=counts[mode]??={before:0,after:0};k.before+=old.length;k.after+=now.length;
    if(mode==="continue") {for(const a of old)beforeRules[a.rule]=(beforeRules[a.rule]??0)+1;for(const a of now)afterRules[a.rule]=(afterRules[a.rule]??0)+1;}
  }
}
const diffs=Object.keys({...beforeRules,...afterRules}).sort().filter(k=>beforeRules[k]!==afterRules[k]).map(k=>[k,beforeRules[k]??0,afterRules[k]??0]);
let hafsChecked=0;const hafsFailures:string[]=[];
const variants=[{mode:"continue" as const},{mode:"stop" as const},{mode:"both" as const},{startFresh:true},{stopAt:0}];
for(const [i,line] of CORPUS_LINES.split("\n").entries()) {
  if(i%100===0)await new Promise<void>(resolve=>setImmediate(resolve));
  const [surah,ayah]=line.split("|");
  for(const opts of variants){
    const old=baseline(Number(surah),Number(ayah),opts),now=current(Number(surah),Number(ayah),opts);hafsChecked++;
    if(JSON.stringify(old)!==JSON.stringify(now)&&hafsFailures.length<10)hafsFailures.push(`${surah}:${ayah} ${JSON.stringify(opts)}`);
  }
}
console.log(JSON.stringify({warshVerses:rows.length,counts,continueRuleCounts:diffs,hafsChecked,hafsFailures}));
if(hafsFailures.length || hafsChecked!==31180)process.exitCode=1;
