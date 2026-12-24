import {readFileSync} from 'node:fs'
import {tokenize} from './src/tokenizer.ts'
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.ts'
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json','utf8')))
for(const ref of process.argv.slice(2)){
const [s,a,w]=ref.split(':').map(Number),text=corpus.get(s,a),cps=[...text],v=tokenize(text,{profile:'kfgqpc'})
console.log(ref,v.words.map((l,j)=>[j,l]).filter(([j])=>!Number.isInteger(w)||Math.abs(w-j)<2).map(([j,l])=>j+cps.slice(l.start,l.end).join('')).join(' '))
}
