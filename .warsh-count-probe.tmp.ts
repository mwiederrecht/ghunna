import {readFileSync} from 'node:fs';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {tokenize} from './src/tokenizer.js';
import {tanwinSkeleton} from './src/riwayat/common/tanwin-key.js';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const corpus=loadRiwayahCorpus(rows);
for(const r of rows.filter(x=>[19,20,53,79,96].includes(x.sura_no))){
 const text=corpus.get(r.sura_no,r.aya_no)!;const words=tokenize(text,{profile:'kfgqpc'}).words;
 for(const w of words){
  const key=tanwinSkeleton(w),pos=words.indexOf(w),prev=words[pos-1];
  const prior2=words[pos-2];
  if(!(r.sura_no===19&&r.aya_no===25&&key.endsWith('قري')||r.sura_no===20&&(key.endsWith('الدنيا')||key.endsWith('هدي')&&!!prev&&tanwinSkeleton(prev).endsWith('مني')||key.endsWith('موسي')&&!!prev&&(tanwinSkeleton(prev).endsWith('اله')||tanwinSkeleton(prev).endsWith('الي')&&!!prior2&&tanwinSkeleton(prior2).endsWith('اوحينا')))||r.sura_no===79&&key.endsWith('طغي')||r.sura_no===53&&(key.endsWith('الدنيا')||key.endsWith('تولي'))||r.sura_no===96&&key.endsWith('ينهي')))continue;
  const a=annotateVerse(r.sura_no,r.aya_no,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus}).annotations.filter(x=>['taqlil','dhawat-al-ya','fath-ra'].includes(x.rule)&&x.range[0]<w.end&&x.range[1]>w.start);
  console.log(JSON.stringify({ref:`${r.sura_no}:${r.aya_no}@${pos}`,word:key,last:pos===words.length-1,letters:w.letters.map(l=>({b:l.base,v:l.vowel,s:l.sukun,sh:l.shadda})),annotations:a.map(x=>({rule:x.rule,range:x.range,derivation:x.derivation,options:x.wajh,citation:x.citation.lines}))}));
 }
}
