/** Diagnostic over externally supplied findings. A word-level match is not a
 * verdict: inspect each remainder against the source and exact letter span. */
import { readFileSync } from "node:fs";
import { tokenize } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

const path=process.argv[2];
if(!path)throw new Error("usage: findings-coverage.ts /path/to/findings-run5.md");
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
const sections=readFileSync(path,"utf8").split("## ").slice(1);
for(const section of sections){
  const [heading,...body]=section.split("\n"), items=[...body.join("\n").matchAll(/(\d+):(\d+) w(\d+)/g)];
  const missing:string[]=[]; let matched=0;
  for(const match of items){
    const [s,a,i]=match.slice(1).map(Number) as [number,number,number];
    const stop=/stop|Āriḍ|Iwaḍ/.test(heading!);
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,...(stop?{stopAt:i}:{}),...(heading!.includes("fresh start")?{startFresh:true}:{})});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words[i]; if(!word)throw new Error(`missing word ${s}:${a}:${i}`);
    const ann=v.annotations.filter(x=>x.range[0]<word.end&&x.range[1]>word.start);
    let ok:boolean|undefined;
    if(heading!.startsWith("Long vowel the reference"))ok=ann.some(x=>x.rule.startsWith("madd-")||["taqlil","dhawat-al-ya"].includes(x.rule));
    else if(heading!.startsWith("Naql missing"))ok=ann.some(x=>x.rule==="naql");
    else if(heading!.startsWith("Ibdāl missing"))ok=ann.some(x=>["ibdal-hamzah","hamzatayn-kalimatayn","hamzatayn-kalima"].includes(x.rule));
    else if(heading!.startsWith("Tashīl missing"))ok=ann.some(x=>["hamzatayn-kalimatayn","hamzatayn-kalima"].includes(x.rule));
    else if(heading!.startsWith("Badal missing"))ok=ann.some(x=>x.rule.startsWith("madd-")||["hamzatayn-kalimatayn","hamzatayn-kalima"].includes(x.rule));
    else if(heading!.startsWith("Heavy lām missing"))ok=ann.some(x=>["lam-taghliz","lam-tarqiq"].includes(x.rule));
    else if(heading!.startsWith("Article lām missing"))ok=ann.some(x=>["lam-qamariyyah","lam-shamsiyyah","hamzatayn-kalima"].includes(x.rule));
    else if(heading!.startsWith("Inclination missing"))ok=ann.some(x=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra","hamzatayn-kalima"].includes(x.rule));
    else if(heading!.startsWith("ʿĀriḍ missing"))ok=ann.some(x=>x.rule==="madd-arid-lissukun");
    else if(heading!.startsWith("ʿIwaḍ missing"))ok=ann.some(x=>x.rule==="madd-iwad");
    else if(heading!.startsWith("Other mergers"))ok=ann.some(x=>x.rule==="idgham-riwayah");
    else if(heading!.startsWith("Connecting hamzah at a fresh start: engine only"))ok=!ann.some(x=>x.rule==="hamzat-wasl");
    else if(heading!.startsWith("Connecting hamzah at a fresh start: missing"))ok=ann.some(x=>x.rule==="hamzat-wasl");
    if(ok===undefined)continue;
    if(ok)matched++;else missing.push(`${s}:${a}:w${i}`);
  }
  if(matched||missing.length)console.log(JSON.stringify({heading,total:items.length,matched,missing}));
}
