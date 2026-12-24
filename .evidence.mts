import {annotateVerse} from './src/verse.ts'
import {QALUN} from './src/riwayah.ts'
import {readFileSync} from 'node:fs'
import {CORPUS_LINES} from './src/corpus-data.ts'
import {tokenize} from './src/tokenizer.ts'
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.ts'
import {alignedTanzilWords} from './src/riwayat/common/verse-alignment.ts'
import {qalunReading} from './src/riwayat/qalun/reading.ts'
import {readingInput} from './src/riwayat/common/reading-input.ts'
import {boundariesFor} from './src/riwayat/common/boundaries.ts'
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json','utf8')), corpus=loadRiwayahCorpus(rows), tanzil=new Map(CORPUS_LINES.split('\n').map(l=>{const [s,a,t]=l.split('|');return [s+'|'+a,t]}))
let groups={}
for (const {sura_no:surah,aya_no:ayah} of rows){
const ref={surah,ayah},text=corpus.get(surah,ayah), v=tokenize(text,{profile:'kfgqpc'}), alignedSourceWords=alignedTanzilWords(corpus,tanzil,surah,ayah), opts={verseRef:ref,alignedSourceWords}
const ann=annotateVerse(surah,ayah,{corpus,riwayah:QALUN}).annotations
const r=qalunReading(text,readingInput(v,boundariesFor(v,{},'continue')),opts), cps=[...text]
for(const {letters:l,index:w,start,end} of v.words){
const items=r.items.filter(i=>i.origin?.word===w), key=l.map(i=>String.fromCodePoint(i.base)).join(''), raw=cps.slice(start,end).join('')
const add=(kind,k=key)=>{let g=groups[kind]??={}, id=g[k]??={s:surah+':'+ayah+':'+w,c:0}; id.c++}
const t=alignedSourceWords?.[w], next=alignedSourceWords?.[w+1], a=t?.letters.at(-1), b=next?.letters[0]
const hamza=x=>x&&'ءأإؤئ'.includes(String.fromCodePoint(x.base))
const find=(rid)=>ann.filter(i=>i.rule===rid&&i.range[0]>=start&&i.range[0]<end)
if(hamza(a)&&a.vowel&&hamza(b)&&b.vowel){
 add('pairs',a.vowel+'-'+b.vowel)
 const end2=v.words[w+1].end
 if(!ann.some(i=>i.rule==='hamzatayn-kalimatayn'&&i.range[0]>=start&&i.range[0]<end2))add('missing pair',key+'-'+v.words[w+1].letters.map(i=>String.fromCodePoint(i.base)).join(''))
}
if(l.at(-2)?.base===0x647&&[0x6e5,0x6e6].includes(l.at(-1)?.base)){
 add('printed-ha','h')
 if(!find('sila-ha-kinayah').length)add('missing-ha')
}else if(find('sila-ha-kinayah').length)add('extra-ha')
if(l.some(i=>i.hints.includes(0x653))&&!ann.some(i=>i.rule.startsWith('madd-')&&i.range[0]>=start&&i.range[0]<end))add('missing-madd')
if(find('izhar-riwayah').length)add('clear',key.at(-1))
if(l.at(-1)?.base===1610&&l.at(-1)?.vowel==='fatha'&&l.at(-2)?.vowel==='kasra'&&!find('ya-idafah').length)add('unlabelled-ya')
if(t&&b&&hamza(b)&&t.letters.at(-2)?.vowel==='kasra'&&[1610,1609].includes(a.base)&&!find('ya-idafah').length)add('ya-before-hamza')
if(!t&&!r.farshReadings?.some(i=>i.origin.word===w))add('uncited-gap')
}
}
for (const [g,d] of Object.entries(groups))console.log(g,Object.values(d).reduce((a,b)=>a+b.c,0),Object.entries(d).slice(0,65).map(([k,v])=>k+'@'+v.s+'*'+v.c).join(' '))
