import { existsSync,readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { WARSH_AZRAQ } from '../src/riwayah.js';
import { loadRiwayahCorpus } from '../src/riwayat/common/kfgqpc-corpus.js';
import { tokenize } from '../src/tokenizer.js';
import { annotateVerse } from '../src/verse.js';
const path='vendor/riwayat/kfgqpc/warsh/warshData_v10.json';
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,'utf8'))):undefined;
const get=(s:number,a:number,index:number,stopAt?:number)=>{
 const verse=annotateVerse(s,a,{corpus:corpus!,riwayah:WARSH_AZRAQ,...(stopAt===undefined?{}:{stopAt})});
 const word=tokenize(verse.text,{profile:'kfgqpc'}).words[index]!;
 return {word,annotations:verse.annotations};
};
it.skipIf(!corpus)('marks the source-identified joined aw and not a moving conjunction',()=>{
 // Shāṭibiyyah 226; al-Budūr and al-Wāfī on 690–692 explain aw-amina.
 const {word,annotations}=get(7,97,0);const waw=word.letters[1]!,hamza=word.letters[2]!;
 expect(annotations.filter(a=>a.rule==='naql'&&a.range[0]===waw.start&&a.range[1]>=hamza.end)).toHaveLength(1);
 expect(annotations.filter(a=>a.rule==='silent'&&a.range[0]===hamza.start)).toHaveLength(1);
 const other=get(7,98,0);expect(other.annotations.some(a=>a.rule==='naql'&&a.range[0]<other.word.end)).toBe(false);
});
it.skipIf(!corpus)('gives the inclined vowel a separate counted length in connection and at an internal stop',()=>{
 for(const [s,a,i,stopped] of [[19,19,1,false],[24,23,8,false],[30,51,3,false],
   [39,64,14,true],[3,195,12,false]] as const){
  const {word,annotations}=get(s,a,i,stopped?i:undefined); const vowel=word.letters.at(-1)!;
  const counted=annotations.filter(x=>x.counts!==undefined&&x.range[0]<=vowel.start&&x.range[1]>=vowel.end);
  expect(counted.map(x=>[x.rule,x.counts]),`${s}:${a}:${i}`).toEqual([['madd-tabii',2]]);
 }
});
it.skipIf(!corpus)('marks a bare final maqṣūrah silent before a confirmed waṣl and restores it at a stop',()=>{
 // Shāṭibiyyah 335–336: a dropped final alif returns before stopping.
 for(const [s,a,i] of [[14,32,10],[39,72,0],[40,17,5],[83,2,3]] as const){
  const connected=get(s,a,i);const last=connected.word.letters.at(-1)!;
  expect(connected.annotations.filter(x=>x.rule==='silent'&&x.range[0]===last.start),`${s}:${a}:${i}`).toHaveLength(1);
  const stopped=get(s,a,i,i);
  expect(stopped.annotations.some(x=>x.rule==='silent'&&x.range[0]===last.start),`${s}:${a}:${i} stopped`).toBe(false);
 }
});
