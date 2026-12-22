/** Compact per-rule flagged-site census. It never writes corpus text. */
import { readFileSync } from "node:fs";
import type { Annotation } from "../../src/annotation.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { annotateVerse } from "../../src/verse.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
const corpus=loadRiwayahCorpus(rows), seen=new Set<string>(), flagged=new Map<string,Set<string>>();
const definitions=readFileSync("src/annotation.ts","utf8").split("export type HafsRuleId")[0]!;
const rules=[...definitions.matchAll(/\| "([a-z-]+)"/gu)].map(x=>x[1]!);

function collect(s:number,a:number,annotations:readonly Annotation[]):void {
  for(const annotation of annotations){
    seen.add(annotation.rule);
    if(annotation.confidence!=="flagged")continue;
    let sites=flagged.get(annotation.rule);
    if(!sites){sites=new Set();flagged.set(annotation.rule,sites);}
    sites.add(`${s}:${a}@${annotation.range[0]}-${annotation.range[1]}`);
  }
}

for(const [i,row] of rows.entries()){
  const s=row.sura_no,a=row.aya_no;
  const modes=[{mode:"continue" as const},{mode:"stop" as const},{mode:"both" as const},{stopAt:0},{startFresh:true}];
  let stop:Annotation[]=[];
  for(const mode of modes){
    const result=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,...mode});
    collect(s,a,result.annotations);
    if(mode.mode==="stop")stop=result.annotations;
  }
  // The teacher-table alternative introduces e.g. fatḥ-rāʾ.
  const alternative={...WARSH_AZRAQ,jarJabbar:"fath" as const,arakahum:"fath" as const,maddBadal:6 as const,dhawatAlYa:"fath" as const};
  collect(s,a,annotateVerse(s,a,{riwayah:alternative,corpus}).annotations);
  const stopOptions=stop.filter(x=>x.rule==="waqf-vowel").flatMap(x=>x.wajh?.options??[]);
  for(const choice of ["rawm","ishmam"] as const)if(stopOptions.includes(choice)){
    collect(s,a,annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,stopVowel:choice},corpus,mode:"stop"}).annotations);
  }
  if(s===68&&a===1)collect(s,a,annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,noonQalam:"izhar"},corpus}).annotations);
  if(i%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
}

const reasons:Record<string,string>={
  "hamzatayn-kalima":"41:43: general two readings versus site-specific tashīl (183–185; c119–c120)",
  "ibdal-hamzah":"41:43 as above; 70:1 disputed underlying etymology (1081; f465)",
  "madd-lazim-kalimi-mukhaffaf":"41:43 same unresolved two-hamzah interaction (183–185; c119–c120)",
  "madd-tabii":"plural relative spelling not independently established (387–388; c220)",
  "madd-arid-lissukun":"underlying vowel or stop boundary unverified (176; c115)",
  "madd-iwad":"inferred tanwīn fatḥ not independently established (Jazariyyah 103)",
  "waqf-ta-maftuha":"open tāʾ's morphological classification unverified (376, 378)",
  "waqf-vowel":"original versus junction vowel not independently established (367–370)",
  "rawm":"original versus junction vowel not independently established (367–370)",
  "ishmam":"original versus junction vowel not independently established (367–370)",
};
const result=rules.map(rule=>({rule,observed:seen.has(rule),flagged:flagged.get(rule)?.size??0,
  ...(process.argv.includes("--sites") && (flagged.get(rule)?.size??0) <= 30 ? {sites:[...(flagged.get(rule)??[])]} : {})}));
if(process.argv.includes("--markdown")){
  console.log("| Rule ID | Flagged sites | Undecided in the scanned settings |\n|---|---:|---|");
  for(const item of result)console.log(`| \`${item.rule}\` | ${item.observed?item.flagged:"not observed"} | ${item.flagged?(reasons[item.rule]??"Source correspondence remains unverified"):"—"} |`);
}else console.log(JSON.stringify({verses:rows.length,scans:"default continue/stop/both/stopAt:0/startFresh; one fatḥ configuration; available verse-end rawm/ishmam; qalam izhar",rules:result},null,2));
