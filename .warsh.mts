import {readFileSync} from 'node:fs'
import {annotateVerse as before} from './.baseverse.ts'
import {annotateVerse as after} from './src/verse.ts'
import {WARSH_AZRAQ as riwayah} from './src/riwayah.ts'
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.ts'
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')),corpus=loadRiwayahCorpus(rows)
let n=0,diffs=0
for(const {sura_no:s,aya_no:a} of rows){
for(const mode of ['continue','stop','both']){
const opts={riwayah,mode,corpus}
if(JSON.stringify(before(s,a,opts))!==JSON.stringify(after(s,a,opts)))diffs++
n++
}}
console.log({n,diffs})
