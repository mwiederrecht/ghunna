import {readFileSync} from 'node:fs';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {tokenize} from './src/tokenizer.js';
import {alignedTanzilWords} from './src/riwayat/common/verse-alignment.js';
import {NAFI_ALIGNMENT_POLICY} from './src/riwayat/warsh/aligned-farsh.js';
const c=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')));
const t=new Map<string,string>(); for(const row of readFileSync('vendor/quran-uthmani-current.txt','utf8').split('\n')){const [s,a,v]=row.split('|');if(s&&a&&v)t.set(`${s}|${a}`,v);}
for(const [s,a] of [[7,97],[7,98],[19,19],[24,23],[30,51],[39,64],[5,34],[17,60],[50,37],[14,32],[39,72],[40,17],[83,2]] as const){
 const verse=tokenize(c.get(s,a)!,{profile:'kfgqpc'}), src=alignedTanzilWords(c,t,s,a,NAFI_ALIGNMENT_POLICY)!;
 const output=annotateVerse(s,a,{corpus:c,riwayah:WARSH_AZRAQ});
 console.log(`\n${s}:${a}`);
 for(const w of verse.words){const text=[...verse.text].slice(w.start,w.end).join(''); if(!/[وىا]/u.test(text))continue;
 const anns=output.annotations.filter(x=>x.range[0]<w.end&&x.range[1]>w.start).map(x=>`${x.rule}:${x.range.join('-')}:${x.counts??''}:${x.wajh?.selected??''}`);
 console.log(JSON.stringify({i:w.index,text,letters:w.letters.map(l=>[l.base.toString(16),l.vowel,!!l.sukun,!!l.shadda,l.start]),source:src?.[w.index]?.letters.map(l=>[l.base.toString(16),l.vowel,!!l.sukun]),anns}));}
}
