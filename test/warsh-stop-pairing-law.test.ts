import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { WARSH_AZRAQ } from '../src/riwayah.js';
import { loadRiwayahCorpus } from '../src/riwayat/common/kfgqpc-corpus.js';
import { annotateVerse } from '../src/verse.js';
import { tokenize } from '../src/tokenizer.js';
const path='vendor/riwayat/kfgqpc/warsh/warshData_v10.json';
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,'utf8'))):undefined;
it.skipIf(!corpus)('keeps selected distant readings while a stop separates al-Qāḍī pairings',()=>{
  // Al-Budūr, al-Baqarah on dhikran, and al-Raʿd on maʾāb: the
  // restrictions connect readings only while the passage is joined.
  const options={corpus:corpus!,riwayah:WARSH_AZRAQ};
  const connectedRa=annotateVerse(2,199,options).annotations.find(a=>a.rule==='ra-tafkhim'&&a.range[0]===104)!;
  const stoppedRa=annotateVerse(2,199,{...options,stopAt:6}).annotations.find(a=>a.rule==='ra-tafkhim'&&a.range[0]===104)!;
  expect(connectedRa.wajh).toEqual({selected:'tafkhim',options:['tafkhim']});
  expect(stoppedRa.wajh).toEqual({selected:'tafkhim',options:['tafkhim','tarqiq']});
  const connectedMadd=annotateVerse(3,200,options).annotations.find(a=>a.rule==='madd-arid-lissukun'&&a.range[0]===115)!;
  const stoppedMadd=annotateVerse(3,200,{...options,stopAt:2}).annotations.find(a=>a.rule==='madd-arid-lissukun'&&a.range[0]===115)!;
  expect(connectedMadd.counts).toBe(6);expect(stoppedMadd.counts).toBe(6);
  expect(connectedMadd.wajh).toEqual({selected:'6 ḥarakāt',options:['4 ḥarakāt','6 ḥarakāt']});
  expect(stoppedMadd.wajh).toEqual({selected:'6 ḥarakāt',options:['2 ḥarakāt','4 ḥarakāt','6 ḥarakāt']});
});
it.skipIf(!corpus)('offers ʿāriḍ on the two source-identified substituted vowels, not on the moving wāw of fal-yuwaddi',()=>{
  // 176 and 214–215: a substituted vowel before the stopped consonant
  // takes the stop length. The specific sāla reading is given at 1081.
  expect(annotateVerse(2,282,{corpus:corpus!,stopAt:13,riwayah:WARSH_AZRAQ}).annotations
    .some(a=>a.rule==='madd-arid-lissukun')).toBe(false);
  for(const [surah,ayah,index] of [[10,15,10],[70,1,0]] as const){
    const text=corpus!.get(surah,ayah)!,word=tokenize(text,{profile:'kfgqpc'}).words[index]!;
    for(const maddArid of [4,6] as const){
      const annotations=annotateVerse(surah,ayah,{corpus:corpus!,stopAt:index,
        riwayah:{...WARSH_AZRAQ,maddBadal:6,stricterTahrirat:false,maddArid}}).annotations;
      const arid=annotations.filter(a=>a.rule==='madd-arid-lissukun'&&a.range[0]>=word.start&&a.range[1]<=word.end);
      expect(arid.map(a=>a.counts),`${surah}:${ayah}:${index}`).toEqual([maddArid]);
      if(surah===10) expect(annotations.some(a=>a.rule==='madd-lin'&&a.range[0]>=word.start&&a.range[1]<=word.end)).toBe(false);
    }
  }
});
