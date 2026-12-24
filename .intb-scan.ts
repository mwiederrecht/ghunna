import {readFileSync,writeFileSync} from 'node:fs';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
import {tokenize,isSakin} from './src/tokenizer.js';
import {alignedTanzilWords} from './src/riwayat/common/verse-alignment.js';
import {NAFI_ALIGNMENT_POLICY} from './src/riwayat/warsh/aligned-farsh.js';
import {ALEF,ALEF_MAKSURA,DAGGER_ALIF,HAMZA_FAMILY,WAW} from './src/chars.js';
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const corpus=loadRiwayahCorpus(rows),source=new Map<string,string>();
for(const row of readFileSync('vendor/quran-uthmani-current.txt','utf8').split('\n')){const [s,a,t]=row.split('|');if(s&&a&&t)source.set(`${s}|${a}`,t)}
const joined:unknown[]=[],unlength:unknown[]=[],maq:unknown[]=[];
for(const row of rows){const s=row.sura_no,a=row.aya_no,v=tokenize(corpus.get(s,a)!,{profile:'kfgqpc'}),aligned=alignedTanzilWords(corpus,source,s,a,NAFI_ALIGNMENT_POLICY)!;
 for(const w of v.words){const src=aligned?.[w.index]?.letters;
  for(let i=0;i+1<w.letters.length;i++){const x=w.letters[i]!,y=w.letters[i+1]!,sx=src?.[i],sy=src?.[i+1];
   if(x.base===WAW&&x.vowel&&y.base===ALEF&&y.vowel&&sx?.base===WAW&&sy&&HAMZA_FAMILY.has(sy.base)) joined.push({ref:`${s}:${a}:${w.index}`,at:i,prev:w.letters[i-1]?.vowel,targetWaw:x.vowel,targetHamza:y.vowel,sourceWaw:sx.vowel,sourceSakin:isSakin(sx),sourceHamza:sy.vowel});
  }
 }
 for(const mode of ['continue','stop'] as const){const anns=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ,mode}).annotations;
  for(const w of v.words){const inc=anns.filter(x=>['dhawat-al-ya','taqlil','fath-ra','imala-kubra'].includes(x.rule)&&x.range[0]<w.end&&x.range[1]>w.start);
   for(const x of inc){const vowel=w.letters.filter(l=>[ALEF,ALEF_MAKSURA,DAGGER_ALIF].includes(l.base)&&x.range[0]<=l.start&&x.range[1]>=l.end).at(-1);if(!vowel)continue;
    const covering=anns.filter(z=>z.range[0]<=vowel.start&&z.range[1]>=vowel.end),numeric=covering.filter(z=>z.counts!==undefined);
    if(!numeric.length&&!covering.some(z=>z.rule==='silent')) unlength.push({ref:`${s}:${a}:${w.index}:${mode}`,at:vowel.start,rule:x.rule,other:covering.map(z=>z.rule)});
   }
   const last=w.letters.at(-1),previous=w.letters.at(-2),next=v.words[w.index+1];
   if(last?.base===ALEF_MAKSURA&&!last.sukun&&!last.vowel&&!last.tanwin&&previous?.vowel==='fatha'&&next&&anns.some(z=>z.rule==='hamzat-wasl'&&z.range[0]===next.letters[0]?.start&&z.confidence==='certain')) maq.push({ref:`${s}:${a}:${w.index}:${mode}`,at:last.start,silent:anns.some(z=>z.rule==='silent'&&z.range[0]===last.start)});
  }
 }
}
writeFileSync('/private/tmp/ghunna-intb-scan.json',JSON.stringify({joined,unlength,maq}));console.log(JSON.stringify({joined,unlength:unlength.length,maq:maq.length}));
