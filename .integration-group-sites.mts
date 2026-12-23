import { readFileSync } from 'node:fs';
import { loadRiwayahCorpus } from './src/riwayat/common/kfgqpc-corpus.js';
import { annotateVerse } from './src/verse.js';
import { tokenize } from './src/tokenizer.js';
import { WARSH_AZRAQ } from './src/riwayah.js';
import { WARSH_WORD_DIVISION_DIFFERENCES, WARSH_ORTHOGRAPHIC_GAPS } from './tools/riwayat/warsh-farsh-alignment.js';
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'))),tanzil=new Map<string,string>();
for(const line of readFileSync('vendor/quran-uthmani-current.txt','utf8').split('\n')){const [s,a,t]=line.split('|');if(s&&a&&t)tanzil.set(`${s}:${a}`,t);}
for(const entry of [...WARSH_WORD_DIVISION_DIFFERENCES,...WARSH_ORTHOGRAPHIC_GAPS.map(x=>({target:[x.target],hafs:[x.hafs],kind:x.kind}))]) {
 const source=entry.hafs.map(ref=>{const [s,a,i]=ref.split(':').map(Number);const text=tanzil.get(`${s}:${a}`)!;const w=tokenize(text).words[i]!;return {ref,word:[...text].slice(w.start,w.end).join('')};});
 const target=entry.target.map(ref=>{const [s,a,i]=ref.split(':').map(Number);const result=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ});const w=tokenize(result.text,{profile:'kfgqpc'}).words[i]!;return {ref,word:[...result.text].slice(w.start,w.end).join(''),annotations:result.annotations.filter(x=>x.range[0]<w.end&&w.start<x.range[1]).map(x=>({rule:x.rule,confidence:x.confidence,derivation:x.derivation,citation:x.citation}))};});
 console.log(JSON.stringify({kind:entry.kind,target,source}));
}
