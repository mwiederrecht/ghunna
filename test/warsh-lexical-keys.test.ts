import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { ALEF,ALEF_MAKSURA,DAGGER_ALIF,HAMZA_FAMILY,HAMZAT_WASL,SMALL_WAW,SMALL_YEH,YEH } from "../src/chars.js";
import { tokenize,type Word } from "../src/tokenizer.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { waslFormKey,waslShapeKey } from "../src/riwayat/common/wasl-key.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const normalized=(base:number)=>base===HAMZAT_WASL?ALEF:base===ALEF_MAKSURA?YEH:HAMZA_FAMILY.has(base)?ALEF:base;
const oldSkeleton=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base)).map(l=>String.fromCodePoint(normalized(l.base))).join("");
const oldForm=(w:Word,ignore:boolean)=>{
  const ls=w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  return ls.map((l,i)=>`${String.fromCodePoint(normalized(l.base))}${i&&!(ignore&&i===ls.length-1)?l.vowel?.[0]??(l.tanwin?`t${l.tanwin}`:"_"):"_"}${i&&l.shadda?"s":""}`).join("");
};
const oldShape=(w:Word)=>w.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base)).map(l=>String.fromCodePoint(l.base===HAMZAT_WASL||HAMZA_FAMILY.has(l.base)?ALEF:l.base)).join("");

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("preserves every lexical comparison key across the corpus",()=>{
  const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
  const corpus=loadRiwayahCorpus(rows),mismatches:string[]=[];
  for(const row of rows)for(const word of tokenize(corpus.get(row.sura_no,row.aya_no)!,{profile:"kfgqpc"}).words){
    if(tanwinSkeleton(word)!==oldSkeleton(word)||waslFormKey(word)!==oldForm(word,false)||
      waslFormKey(word,true)!==oldForm(word,true)||waslShapeKey(word)!==oldShape(word))
      mismatches.push(`${row.sura_no}:${row.aya_no}#${word.index}`);
  }
  expect(mismatches).toEqual([]);
},120_000);

it("observes token mutations on subsequent calls",()=>{
  const word=tokenize(String.fromCodePoint(0x628,0x64e,0x62a,0x650)).words[0]!;
  const old=[tanwinSkeleton(word),waslFormKey(word),waslFormKey(word,true),waslShapeKey(word)];
  word.letters[1]!.base=0x646;
  word.letters[1]!.vowel="damma";
  const now=[tanwinSkeleton(word),waslFormKey(word),waslFormKey(word,true),waslShapeKey(word)];
  expect(now.every((x,i)=>x!==old[i])).toBe(true);
});
