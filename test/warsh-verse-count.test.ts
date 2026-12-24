import {existsSync,readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {WARSH_AZRAQ} from '../src/riwayah.js';
import {annotateVerse} from '../src/verse.js';
import {tokenize} from '../src/tokenizer.js';
import {tanwinSkeleton} from '../src/riwayat/common/tanwin-key.js';
import {loadRiwayahCorpus} from '../src/riwayat/common/kfgqpc-corpus.js';
import {RHYME_SURAHS} from '../src/riwayat/warsh/dhawat.js';
import {ALEF,ALEF_MAKSURA,DAGGER_ALIF,YEH} from '../src/chars.js';
const path='vendor/riwayat/kfgqpc/warsh/warshData_v10.json';
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,'utf8'))):undefined;
it('uses the eleven sūrahs named in the verse-ending chapter',()=>{
 expect([...RHYME_SURAHS].sort((a,b)=>a-b)).toEqual([20,53,70,75,79,80,87,91,92,93,96]);
});
it.skipIf(!corpus)('does not incline the true yāʾ of qarrī at 19:25',()=>{
 const v=annotateVerse(19,25,{riwayah:WARSH_AZRAQ,corpus:corpus!});
 const words=tokenize(v.text,{profile:'kfgqpc'}).words;
 const w=words.find(x=>tanwinSkeleton(x).endsWith('قري'));
 expect(w).toBeDefined();
 expect(v.annotations.filter(a=>['taqlil','dhawat-al-ya','fath-ra'].includes(a.rule)&&a.range[0]<w!.end&&a.range[1]>w!.start)).toEqual([]);
});
// Qarrī ends in true long ī, not the alif restored in qurā (335–336).
it.skipIf(!corpus)('does not incline the true yāʾ of qarrī when stopping on the word',()=>{
 const connected=annotateVerse(19,25,{riwayah:WARSH_AZRAQ,corpus:corpus!});
 const w=tokenize(connected.text,{profile:'kfgqpc'}).words.find(x=>tanwinSkeleton(x).endsWith('قري'))!;
 const stopped=annotateVerse(19,25,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index});
 expect(stopped.annotations.filter(a=>['taqlil','dhawat-al-ya','fath-ra'].includes(a.rule)&&a.range[0]<w.end&&a.range[1]>w.start)).toEqual([]);
});
it.skipIf(!corpus)('checks all bare-yāʾ and maqṣūrah inclination spans in the corpus',async()=>{
 const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync(path,'utf8'));
 const sites:string[]=[];
 for(const [i,row] of rows.entries()){
  const v=annotateVerse(row.sura_no,row.aya_no,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus:corpus!,mode:'stop'});
  const words=tokenize(v.text,{profile:'kfgqpc'}).words;
  for(const a of v.annotations){
   if(!(a.rule==='dhawat-al-ya'||a.rule==='taqlil'&&a.citation.lines.some(n=>n>=291&&n<=315)))continue;
   const w=words.find(x=>x.start<=a.range[0]&&a.range[0]<x.end);if(!w)continue;
   const span=w.letters.filter(l=>a.range[0]<=l.start&&l.start<a.range[1]);
   if(span.some(l=>l.base===ALEF||l.base===DAGGER_ALIF)||!span.some(l=>l.base===YEH||l.base===ALEF_MAKSURA))continue;
   sites.push(`${row.sura_no}:${row.aya_no}@${w.index}`);
  }
  if(i%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
 }
 // Each is a sourced elided alif restored at a stop, rather than qarrī's
 // true yāʾ; the inventory also detects any new false-positive span.
 expect(sites.sort()).toEqual(['18:13@10','20:9@17','20:120@10','20:3@5','20:6@6','20:22@3',
  '20:51@10','20:57@13','20:58@7','20:127@8','20:134@10','53:30@15','79:16@5','75:35@4', // sudan regains its alif at the verse end (296, 337–338)
 
  '87:1@3','87:11@1','92:15@3','92:17@1'].sort());
},180_000);
it.skipIf(!corpus)('inventories true long-yāʾ candidates at internal stops',async()=>{
 const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync(path,'utf8'));
 const falseSites:string[]=[];let candidates=0;
 for(const [i,row] of rows.entries()){
  const text=corpus!.get(row.sura_no,row.aya_no)!;
  for(const w of tokenize(text,{profile:'kfgqpc'}).words){
   const seat=w.letters.at(-1),before=w.letters.at(-2);
   if(!seat||!before||![YEH,ALEF_MAKSURA].includes(seat.base)||seat.vowel||seat.shadda||seat.sukun)continue;
   candidates++;
   if(!['kasra','damma'].includes(before.vowel??''))continue;
   const v=annotateVerse(row.sura_no,row.aya_no,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus:corpus!,stopAt:w.index});
   if(v.annotations.some(a=>['taqlil','dhawat-al-ya','fath-ra'].includes(a.rule)&&a.range[0]<=seat.start&&a.range[1]>=seat.end))
    falseSites.push(`${row.sura_no}:${row.aya_no}@${w.index}`);
  }
  if(i%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
 }
 // A true long ī or ū is not a restored alif of yāʾ origin (al-Wāfī
 // on 291–294 and 335–336); this includes qarrī and the dhikrī class.
 expect(candidates).toBe(3361);expect(falseSites).toEqual([]);
},180_000);
it.skipIf(!corpus)('marks restored verse-ending alifs as stop-dependent',()=>{
 // Shāṭibiyyah 314–315, 335–336; al-Wāfī on those lines.
 for(const [s,a] of [[20,3],[20,6],[20,22],[20,51],[20,134],[53,30],[79,16],[87,1],[87,11],[92,15],[92,17]] as const){
  const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus:corpus!,mode:'stop'});
  const last=tokenize(v.text,{profile:'kfgqpc'}).words.at(-1)!;
  const reading=v.annotations.find(x=>x.rule==='taqlil'&&x.citation.lines.includes(306)&&x.range[0]>=last.start&&x.range[1]<=last.end);
  expect(reading?.waqfDependent,`${s}:${a}`).toBe(true);
  expect(reading?.citation.lines,`${s}:${a}`).toContain(335);
  const end=last.letters.at(-1)!;
  // 168–170 and 335–336. Both written seats represent the restored
  // alif, including full yāʾ in al-Aʿlā and al-Layl.
  const length=v.annotations.filter(x=>x.range[0]===end.start&&(x.rule.startsWith('madd-')||x.rule==='silent'));
  expect(length.map(x=>[x.rule,x.counts]),`${s}:${a}`).toEqual([['madd-tabii',2]]);
  if(end.base===YEH){
   const joined=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
   expect(joined.annotations.filter(x=>x.range[0]<=end.start&&x.range[1]>=end.end).map(x=>x.rule)).toEqual(['silent']);
  }
 }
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
it.skipIf(!corpus)('uses the preferred later Madinan count at ilāhi Mūsā and man tawallā',()=>{
 // Al-Qāḍī, al-Budūr, Ṭā-Hā and al-Najm; al-Dānī, al-Bayān,
 // Ṭā-Hā p. 182 and al-Najm; al-Ṣafāqusī, Ghayth pp. 389–390.
 // Al-Budūr gives both readings of Mūsā. For man tawallā the mnemonic
 // on p. 390 and Ghayth's al-Najm list correct the reversal on p. 389.
 for(const [s,a,stem,previous] of [[20,86,'موسي','اله'],[53,28,'تولي','من']] as const)
  for(const selected of ['taqlil','fath'] as const){
   const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,maddBadal:6,dhawatAlYa:selected},corpus:corpus!});
   const words=tokenize(v.text,{profile:'kfgqpc'}).words;
   const w=words.find(x=>tanwinSkeleton(x).endsWith(stem)&&x.index>0&&tanwinSkeleton(words[x.index-1]!).endsWith(previous))!;
   const reading=v.annotations.find(x=>x.rule==='dhawat-al-ya'&&x.range[0]<w.end&&x.range[1]>w.start)!;
   expect(reading.wajh,`${s}:${a}`).toEqual({selected,options:['fath','taqlil']});
   expect(reading.confidence,`${s}:${a}`).toBe('certain');
   expect(reading.derivation).toContain('later Madinan');
   expect(reading.tahrirat).toContain(s===20?'explicitly permits both':'al-Najm list');
   expect(reading.tahrirat,`${s}:${a}`).toContain('al-Dānī');
  }
});
it.skipIf(!corpus)('checks the remaining count-sensitive endings and the Ṭā-Hā opening',()=>{
 const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,dhawatAlYa:'fath' as const};
 for(const [s,a,stem] of [[20,71,'الدنيا'],[53,28,'الدنيا'],[53,32,'تولي'],[79,17,'طغي'],[96,9,'ينهي']] as const){
  const v=annotateVerse(s,a,{riwayah,corpus:corpus!});
  const w=tokenize(v.text,{profile:'kfgqpc'}).words.find(x=>tanwinSkeleton(x).endsWith(stem))!;
  const reading=v.annotations.find(x=>x.rule==='taqlil'&&x.citation.lines.includes(306)&&x.range[0]<w.end&&x.range[1]>w.start);
  expect(reading?.wajh,`${s}:${a}`).toEqual({selected:'taqlil',options:['taqlil']});
 }
 const shami=annotateVerse(20,76,{riwayah,corpus:corpus!});
 const musa=tokenize(shami.text,{profile:'kfgqpc'}).words.find(x=>tanwinSkeleton(x).endsWith('موسي'))!;
 expect(shami.annotations.find(x=>x.rule==='dhawat-al-ya'&&x.range[0]<musa.end&&x.range[1]>musa.start)?.wajh)
  .toEqual({selected:'fath',options:['fath','taqlil']});
 const huda=annotateVerse(20,120,{riwayah,corpus:corpus!,mode:'stop'});
 const last=tokenize(huda.text,{profile:'kfgqpc'}).words.at(-1)!;
 const restored=huda.annotations.find(x=>x.rule==='taqlil'&&x.range[0]>=last.start&&x.range[1]<=last.end);
 expect(restored?.wajh).toEqual({selected:'taqlil',options:['taqlil']});
 expect(restored?.waqfDependent).toBe(true);
 const opening=annotateVerse(20,1,{riwayah,corpus:corpus!});
 expect(opening.annotations.some(x=>x.rule==='imala-kubra'&&x.citation.lines.includes(739))).toBe(true);
});
