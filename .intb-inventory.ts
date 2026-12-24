import {readFileSync,writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';import {WARSH_AZRAQ} from './src/riwayah.js';import {annotateVerse} from './src/verse.js';import {tokenize} from './src/tokenizer.js';import {HEH,SMALL_WAW,SMALL_YEH,WAW,YEH} from './src/chars.js';import {pronominalHaStop,stopVowelReadingEvidence} from './src/riwayat/warsh/stop-vowel.js';
const old=await import(pathToFileURL('/private/tmp/ghunna-intb-old/src/verse.ts').href),rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8')),corpus=loadRiwayahCorpus(rows);
const changed:any[]=[],final:any[]=[];const opt=(aa:any[],w:any,reading:string)=>aa.some(a=>a.rule==='waqf-vowel'&&a.range[0]>=w.start&&a.range[0]<w.end&&a.wajh?.options?.includes(reading));
for(const r of rows){const s=r.sura_no,a=r.aya_no,words=tokenize(corpus.get(s,a)!,{profile:'kfgqpc'}).words;
 for(const w of words){const letters=w.letters,tail=letters.at(-1),h=[SMALL_WAW,SMALL_YEH].includes(tail?.base??-1)?letters.at(-2):tail;if(h?.base!==HEH)continue;
  const common={corpus,riwayah:WARSH_AZRAQ,stopAt:w.index},now=annotateVerse(s,a,common).annotations,prior=old.annotateVerse(s,a,common).annotations;
  const n=opt(now,w,'rawm (allow-all)'),o=opt(prior,w,'rawm (allow-all)');if(n===o)continue;
  const pos=letters.indexOf(h),p=letters[pos-1],pp=letters[pos-2],analysis=pronominalHaStop(w),e=stopVowelReadingEvidence(w);
  changed.push({ref:`${s}:${a}@${w.index}`,added:n,haVowel:h.vowel,before:p?.base===WAW?'waw':p?.base===YEH?'ya':p?.vowel??`U+${p?.base.toString(16)}`,beforePrev:pp?.vowel,restricted:analysis?.restricted??null,evidence:e?.description??null});
 }
 const common={corpus,riwayah:WARSH_AZRAQ,mode:'stop' as const},w=words.at(-1)!;const n=opt(annotateVerse(s,a,common).annotations,w,'ishmam'),o=opt(old.annotateVerse(s,a,common).annotations,w,'ishmam');if(n!==o)final.push({ref:`${s}:${a}@${w.index}`,added:n,last:w.letters.at(-1)?.base.toString(16),vowel:w.letters.at(-1)?.vowel,tanwin:w.letters.at(-1)?.tanwin});
}
const counts:Record<string,number>={};for(const x of changed){const k=JSON.stringify([x.added,x.haVowel,x.before,x.restricted]);counts[k]=(counts[k]??0)+1}writeFileSync('/private/tmp/ghunna-intb-inventory.json',JSON.stringify({changed,final,counts}));console.log(JSON.stringify({changed:changed.length,counts,final},null,2));
