import {readFileSync} from 'node:fs'
import {CORPUS_LINES} from './src/corpus-data.ts'
import {annotateVerse} from './src/verse.ts'
import {tokenize} from './src/tokenizer.ts'
import {QALUN} from './src/riwayah.ts'
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.ts'
import {alignedTanzilWords} from './src/riwayat/common/verse-alignment.ts'
import {qalunReading} from './src/riwayat/qalun/reading.ts'
import {readingInput} from './src/riwayat/common/reading-input.ts'
import {boundariesFor} from './src/riwayat/common/boundaries.ts'
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json','utf8')), corpus=loadRiwayahCorpus(rows), tanzil=new Map(CORPUS_LINES.split('\n').map(l=>{const [s,a,t]=l.split('|');return [s+'|'+a,t]}))
let words=0, counts={}, total={}, unknown={}, errors=0, started=Date.now()
for (const {sura_no:surah,aya_no:ayah} of rows){
const ref={surah,ayah},text=corpus.get(surah,ayah), v=tokenize(text,{profile:'kfgqpc'}), alignedSourceWords=alignedTanzilWords(corpus,tanzil,surah,ayah), opts={riwayah:QALUN,verseRef:ref,alignedSourceWords}
words+=v.words.length
const r=qalunReading(text,readingInput(v,boundariesFor(v,{},'continue')),opts)
const u=new Map(r.items.filter(i=>i.kind==='unresolved').map(i=>[i.origin.word,i.reason]))
for(const [w,why] of u){unknown[why]=(unknown[why]||0)+1;console.log('?',surah+':'+ayah+':'+w,why,v.words[w].letters.map(l=>[l.base,l.vowel,l.tanwin,l.shadda?1:0].join(',')).join('/'),alignedSourceWords?.[w]?.letters.map(l=>[l.base,l.vowel,l.tanwin,l.shadda?1:0].join(',')).join('/')||'-')}
for(const mode of process.argv.slice(2)){
try{
const a=annotateVerse(surah,ayah,{riwayah:QALUN,corpus,mode}).annotations
total[mode]=(total[mode]||0)+a.length
if(mode==='continue')for(const i of a)counts[i.rule]=(counts[i.rule]||0)+1
}catch(e){if(errors++<4)console.error(surah,ayah,mode,e)}
}
}
console.error(JSON.stringify({words,total,counts,unknown,errors,ms:Date.now()-started}))
