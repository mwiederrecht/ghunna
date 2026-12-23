import {readFileSync} from 'node:fs';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {tokenize} from './src/tokenizer.js';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')));
for(const ayah of [51,91]){
 const plain=annotateVerse(10,ayah,{riwayah:WARSH_AZRAQ,corpus});
 const second=plain.annotations.find(x=>x.rule==='madd-badal'&&x.citation.lines.includes(193))!;
 const word=tokenize(plain.text,{profile:'kfgqpc'}).words.find(w=>w.start<=second.range[0]&&second.range[0]<w.end)!;
 const riwayah={...WARSH_AZRAQ,alanBadal:'three-lengths' as const,maddArid:2 as const};
 const v=annotateVerse(10,ayah,{riwayah,corpus,stopAt:word.index});
 console.log('āl-āna stop',ayah,JSON.stringify(v.annotations.filter(x=>x.range[0]>=word.start&&x.range[0]<word.end&&['hamzatayn-kalima','madd-badal','madd-arid-lissukun'].includes(x.rule)).map(x=>({rule:x.rule,range:x.range,counts:x.counts,citation:x.citation.lines,derivation:x.derivation,options:x.wajh}))));
}
const later=annotateVerse(10,91,{riwayah:{...WARSH_AZRAQ,alanIbdalLength:6,maddArid:2},corpus,mode:'stop'});
console.log('āl-āna before stop',JSON.stringify(later.annotations.filter(x=>(x.rule==='madd-badal'&&x.citation.lines.includes(193))||x.rule==='madd-arid-lissukun').map(x=>({rule:x.rule,range:x.range,counts:x.counts,citation:x.citation.lines,derivation:x.derivation,options:x.wajh}))));
for(const policy of ['qasr-only','three-lengths'] as const){
 const v=annotateVerse(53,49,{riwayah:{...WARSH_AZRAQ,ulaBadal:policy},corpus});
 console.log('ʿādan al-ūlā',policy,JSON.stringify(v.annotations.filter(x=>x.rule==='madd-badal'&&x.citation.lines.includes(230)).map(x=>({range:x.range,counts:x.counts,citation:x.citation.lines,options:x.wajh}))));
}
