import {readFileSync} from 'node:fs';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {tokenize} from './src/tokenizer.js';
import {ALEF,LAM} from './src/chars.js';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const corpus=loadRiwayahCorpus(rows),base={...WARSH_AZRAQ,maddBadal:6 as const,stricterTahrirat:false};
const variants={...base,maddArid:4 as const,maddLinStop:4 as const,lamStop:'tarqiq' as const,raMisrStop:'tarqiq' as const,raQitrStop:'tafkhim' as const,allaiStop:'rawm-tashil-2' as const,araaytaStop:'ibdal-dani' as const,stopHaKinayah:'allow-all' as const};
const result:Record<string,{sites:number;examples:string[]}>={},failures:string[]=[];
let words=0,freshCandidates=0,failureCount=0;
function add(key:string,ref:string){const d=result[key]??={sites:0,examples:[]};d.sites++;if(d.examples.length<12)d.examples.push(ref);}
function map(a:readonly any[]){return new Map(a.map(x=>[`${x.rule}:${x.range[0]}:${x.range[1]}`,JSON.stringify(x)]));}
for(const row of rows){
 const text=corpus.get(row.sura_no,row.aya_no)!, ws=tokenize(text,{profile:'kfgqpc'}).words;
 for(const w of ws){
  const ref=`${row.sura_no}:${row.aya_no}@${w.index}`;words++;
  try{
   const oldAnnotations=annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,stopAt:w.index}).annotations;
   for(const a of oldAnnotations)if(a.rule==='waqf-vowel'&&w.start<=a.range[0]&&a.range[0]<w.end)
    for(const option of a.wajh?.options??[])if(option!=='sukun')add(`available:${option}`,ref);
   const old=map(oldAnnotations);
   const next=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:variants,corpus,stopAt:w.index}).annotations);
   const changed=new Set<string>();
   for(const k of new Set([...old.keys(),...next.keys()]))if(old.get(k)!==next.get(k))changed.add(k.split(':')[0]!);
   for(const k of changed)add(k,ref);
  }catch(e){failureCount++;if(failures.length<10)failures.push(`${ref} ${String(e)}`);}
  if(w.letters[0]?.base===ALEF&&w.letters[1]?.base===LAM&&w.letters[1]?.vowel){
   freshCandidates++;
   const start=w.index===0?{startFresh:true as const}:{stopAt:w.index-1};
   try{
    const a=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,...start}).annotations);
    const b=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:{...base,startOnNaqlArticle:'lam'},corpus,...start}).annotations);
    const changed=new Set<string>();for(const k of new Set([...a.keys(),...b.keys()]))if(a.get(k)!==b.get(k))changed.add(k.split(':')[0]!);
    for(const k of changed)add(`fresh:${k}`,ref);
   }catch(e){failureCount++;if(failures.length<10)failures.push(`fresh ${ref} ${String(e)}`);}
  }
 }
}
console.log(JSON.stringify({words,freshCandidates,result,failureCount,failures},null,2));
