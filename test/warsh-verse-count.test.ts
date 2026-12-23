import {existsSync,readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {WARSH_AZRAQ} from '../src/riwayah.js';
import {annotateVerse} from '../src/verse.js';
import {tokenize} from '../src/tokenizer.js';
import {tanwinSkeleton} from '../src/riwayat/common/tanwin-key.js';
import {loadRiwayahCorpus} from '../src/riwayat/common/kfgqpc-corpus.js';
const path='vendor/riwayat/kfgqpc/warsh/warshData_v10.json';
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,'utf8'))):undefined;
it.skipIf(!corpus)('does not incline the true yāʾ of qarrī at 19:25',()=>{
 const v=annotateVerse(19,25,{riwayah:WARSH_AZRAQ,corpus:corpus!});
 const words=tokenize(v.text,{profile:'kfgqpc'}).words;
 const w=words.find(x=>tanwinSkeleton(x).endsWith('قري'));
 expect(w).toBeDefined();
 expect(v.annotations.filter(a=>['taqlil','dhawat-al-ya','fath-ra'].includes(a.rule)&&a.range[0]<w!.end&&a.range[1]>w!.start)).toEqual([]);
});
it.skipIf(!corpus)('uses the later Madinan count for the disputed endings',()=>{
 // Al-Dānī, al-Bayān, Ṭā-Hā pp. 182–183; al-Ṣafāqusī, Ghayth, pp. 389–390;
 // al-Qāḍī, al-Budūr, Ṭā-Hā and al-Nāziʿāt: later Madinan is preferred.
 for(const selected of ['fath','taqlil'] as const){
  const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,dhawatAlYa:selected};
  const v=annotateVerse(79,37,{riwayah,corpus:corpus!});
  const words=tokenize(v.text,{profile:'kfgqpc'}).words;
  const w=words.find(x=>tanwinSkeleton(x).endsWith('طغي'))!;
  const a=v.annotations.find(x=>x.rule==='dhawat-al-ya'&&x.range[0]<w.end&&x.range[1]>w.start);
  expect(a?.wajh).toEqual({selected,options:['fath','taqlil']});
 }
 const v=annotateVerse(20,129,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus:corpus!});
 const w=tokenize(v.text,{profile:'kfgqpc'}).words.find(x=>tanwinSkeleton(x).endsWith('الدنيا'))!;
 expect(v.annotations.find(a=>a.rule==='taqlil'&&a.range[0]<w.end&&a.range[1]>w.start)?.wajh).toEqual({selected:'taqlil',options:['taqlil']});
});
