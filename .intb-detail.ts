import {readFileSync,writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';import {WARSH_AZRAQ} from './src/riwayah.js';import {annotateVerse} from './src/verse.js';
const old=await import(pathToFileURL('/private/tmp/ghunna-intb-ledger-before/src/verse.ts').href),rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')),corpus=loadRiwayahCorpus(rows),before=JSON.parse(readFileSync('/private/tmp/ghunna-intb-before.json','utf8')),after=JSON.parse(readFileSync('/private/tmp/ghunna-intb-after.json','utf8'));
const opts=[WARSH_AZRAQ,{...WARSH_AZRAQ,maddBadal:2 as const,maddLinMahmuz:4 as const,dhawatAlYa:'fath' as const},{...WARSH_AZRAQ,maddBadal:6 as const,maddLinMahmuz:6 as const,dhawatAlYa:'taqlil' as const,maddArid:2 as const,stricterTahrirat:false}];
const differences:Record<string,{count:number,examples:string[]}>={};const add=(key:string,ref:string)=>{const d=differences[key]??={count:0,examples:[]};d.count++;if(d.examples.length<5)d.examples.push(ref)};
for(const row of rows)for(const [i,riwayah] of opts.entries())for(const mode of ['continue','stop','both'] as const){const ref=`${row.sura_no}:${row.aya_no}:${i}:${mode}`;if(before[ref].hash===after[ref].hash)continue;
 const p=old.annotateVerse(row.sura_no,row.aya_no,{corpus,riwayah,mode}).annotations,q=annotateVerse(row.sura_no,row.aya_no,{corpus,riwayah,mode}).annotations;
 const key=(a:any)=>`${a.rule}:${a.range[0]}:${a.range[1]}`,pm=new Map(p.map((a:any)=>[key(a),a])),qm=new Map(q.map((a:any)=>[key(a),a]));
 for(const k of new Set([...pm.keys(),...qm.keys()])){const x:any=pm.get(k),y:any=qm.get(k);if(!x){add(`added:${y.rule}`,ref);continue}if(!y){add(`removed:${x.rule}`,ref);continue}if(JSON.stringify(x)===JSON.stringify(y))continue;
  const changed=[...new Set([...Object.keys(x),...Object.keys(y)])].filter(f=>JSON.stringify(x[f])!==JSON.stringify(y[f])).sort();add(`modified:${x.rule}:${changed.join(',')}`,ref);
 }
}
writeFileSync('/private/tmp/ghunna-intb-detail.json',JSON.stringify(differences,null,2));console.log(JSON.stringify(differences,null,2));
