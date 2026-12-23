import {readFileSync} from 'node:fs';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
import {tokenize} from './src/tokenizer.js';
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')));
const refs=[[2,72,4],[2,195,9],[2,195,15],[2,195,43],[2,259,6],[3,48,31],[9,63,14],[10,98,14],[11,27,19],[11,65,11],[2,157,9],[2,181,5],[3,90,13],[3,167,10],[3,195,11],[4,12,54],[4,12,58],[4,65,7],[4,70,7],[4,82,5]];
for(const [s,a,i] of refs){const text=corpus.get(s!,a!)!;const words=tokenize(text,{profile:'kfgqpc'}).words;const frag=(j:number)=>{const w=words[j];return w?[...text].slice(w.start,w.end).join(''):''};console.log(`${s}:${a}:${i} ${frag(i!-1)} / ${frag(i!)} / ${frag(i!+1)}`)}
