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
const r=qalunReading(text,readingInput(v,boundariesFor(v,{},'continue')),opts), cps=[...text]
for(const {letters:l,index:w,start,end} of v.words){
const items=r.items.filter(i=>i.origin?.word===w), key=l.map(i=>String.fromCodePoint(i.base)).join(''), raw=cps.slice(start,end).join('')
const add=(kind,k=key)=>{let g=groups[kind]??={}, id=g[k]??={s:surah+':'+ayah+':'+w,c:0}; id.c++}
if(/ه$/.test(key)&&['damma','kasra'].includes(l.at(-1).vowel)&&!/الله|لله|هذه/.test(key)){
const prev=l.at(-2)
if(prev?.vowel)add('root?')
else if(prev?.base===0x670||prev?.base===0x627)add('root2?')
}
if(l.some(i=>i.hints.includes(0x6df))&&!items.some(i=>i.kind==='omitted'&&i.reason==='silent-always'))add('zero')
if(l.some(i=>i.hints.includes(0x6e0)))add('rect')
if(l.some(i=>i.hints.includes(0x6ec)))add('dot')
if(items.some(i=>i.kind==='omitted'&&i.reason==='bare-alif-seat'))add('seat')
if(items.some(i=>i.kind==='wasl'&&!i.startVowel))add('wasl?')
if(items.some(i=>i.kind==='hamzah'&&i.vowel&&!i.origin.letter)&&w&&r.items.some(i=>i.origin?.word===w-1&&i.kind==='unresolved'))add('adj')
if(l.at(-1)?.base===1610||l.at(-1)?.base===1609)if(l.at(-1).vowel==='fatha'&&!l.at(-1).shadda)add('ya')
if(!alignedSourceWords?.[w])add('unaligned')
}
}
for(const [g,d] of Object.entries(groups))console.log(g,Object.values(d).reduce((a,b)=>a+b.c,0),Object.entries(d).map(([k,v])=>k+'@'+v.s+'*'+v.c).join(' '))
