import {readFileSync} from 'node:fs'
import {annotateVerse} from './src/verse.ts'
import {QALUN} from './src/riwayah.ts'
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.ts'
import {mergeReadings} from './src/riwayat/common/modes.ts'
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json','utf8')),corpus=loadRiwayahCorpus(rows)
let total={},issues=[],flags={},counts={},pairs={},started=Date.now()
for(const {sura_no:s,aya_no:a} of rows){
const results=[]
for(const mode of ['continue','stop','both']){
const {text,annotations}=annotateVerse(s,a,{corpus,riwayah:QALUN,mode})
const n=[...text].length
results.push(annotations)
total[mode]=(total[mode]||0)+annotations.length
for (const i of annotations){
if((i.range[0]<0||i.range[0]>=i.range[1]||i.range[1]>n||i.wajh&&!i.wajh.options.includes(i.wajh.selected))&&issues.length<20)issues.push([s,a,mode,i.rule,i.range])
if(mode==='continue'){
counts[i.rule]=(counts[i.rule]||0)+1
if(i.rule==='hamzatayn-kalimatayn')pairs[i.wajh.selected]=(pairs[i.wajh.selected]||0)+1}
if(i.confidence==='flagged'&&mode!=='both'){let f=flags[mode+i.rule]??={n:0,examples:[]};if(f.n++<4)f.examples.push([s,a,i.range[0]])}
}
}
if(s%10===0&&a===1&&JSON.stringify(mergeReadings(results[0],results[1]))!==JSON.stringify(results[2]))issues.push([s,a,'both'])
}
console.log(JSON.stringify({ms:Date.now()-started,total,issues,flags,counts,pairs}))
