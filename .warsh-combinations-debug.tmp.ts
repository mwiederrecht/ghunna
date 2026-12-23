import {readFileSync} from 'node:fs';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
import {tokenize,isSakin} from './src/tokenizer.js';
import {YEH,ALEF,DAGGER_ALIF,HEH,WAW,FEH,BEH,KAF,LAM} from './src/chars.js';
import {tanwinSkeleton} from './src/riwayat/common/tanwin-key.js';
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')));
for(const [s,a] of [[91,13],[2,30],[13,30],[9,65],[30,9],[46,25],[20,97],[21,48],[33,41],[7,25],[7,26]] as const){
 for(const mode of ['continue','stop'] as const){
  const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus,mode});
  const words=tokenize(v.text,{profile:'kfgqpc'}).words;
  const rows=v.annotations.filter(x=>['madd-badal','madd-arid-lissukun','dhawat-al-ya','ra-tafkhim','ra-tarqiq'].includes(x.rule)&&(x.wajh||x.rule==='madd-badal')).map(x=>({r:x.rule,p:x.range,c:x.counts,w:words.find(z=>z.start<=x.range[0]&&x.range[0]<z.end)?.index,o:x.wajh?.options}));
  console.log(`${s}:${a} ${mode}`,JSON.stringify(rows));
  if(s===91){const w=words.at(-1)!; console.log('SUQYA',tanwinSkeleton(w),JSON.stringify(w.letters.map(l=>({b:l.base,v:l.vowel,t:l.tanwin,s:l.sukun}))));}
 }
}
const raw:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const forms=new Map<string,string[]>();
const patterns=new Map<string,string[]>();
for(const {sura_no:s,aya_no:a} of raw)for(const w of tokenize(corpus.get(s,a)!,{profile:'kfgqpc'}).words){
 const l=w.letters;
 if(l.some((x,i)=>x.base===YEH&&x.vowel==='fatha'&&[ALEF,DAGGER_ALIF].includes(l[i+1]?.base??-1)&&l[i+2]?.base===HEH&&!!l[i-1]&&isSakin(l[i-1]!))){
  const k=tanwinSkeleton(w);if(!forms.has(k))forms.set(k,[]);forms.get(k)!.push(`${s}:${a}`);
 }
 if(l.some((x,i)=>[ALEF,DAGGER_ALIF].includes(x.base)&&l[i+1]?.base===HEH&&l[i-1]?.vowel==='fatha'&&!!l[i-2]&&isSakin(l[i-2]!)&&!!l[i-3]?.vowel&&l.slice(0,i-3).every(z=>[WAW,FEH,BEH,KAF,LAM].includes(z.base)))){
  const k=tanwinSkeleton(w);if(!patterns.has(k))patterns.set(k,[]);patterns.get(k)!.push(`${s}:${a}`);
 }
}
console.log('FU_LA_BEFORE_HA',JSON.stringify(Object.fromEntries(forms)));
console.log('THREE_RADICAL_HA_PATTERNS',JSON.stringify(Object.fromEntries(patterns)));
