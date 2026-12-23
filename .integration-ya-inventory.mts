import {readFileSync} from 'node:fs';import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';import {tokenize} from './src/tokenizer.js';
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')),c=loadRiwayahCorpus(rows);const out=[];
for(const r of rows){const t=c.get(r.sura_no,r.aya_no)!;for(const w of tokenize(t,{profile:'kfgqpc'}).words){const l=w.letters,n=l.length;if(n<4)continue;const y=l[n-1]!,h=l[n-2]!,a=l[n-3]!,p=l[n-4]!;if(y.base===0x64a&&y.sukun&&!y.vowel&&!y.tanwin&&h.base===0x621&&h.vowel==='kasra'&&a.base===0x627&&!a.vowel&&!a.tanwin&&p.vowel==='fatha')out.push({ref:`${r.sura_no}:${r.aya_no}:${w.index}`,offset:y.start,text:[...t].slice(w.start,w.end).join('')});}}
console.log(JSON.stringify(out));
