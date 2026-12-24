import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("marks the separator alif after wāw even when the wāw acquires a vowel",()=>{
  for(const [s,a,needle] of [[2,13,"خَلَوِاْ"],[2,15,"اَ۪شْتَرَوُاْ"],[37,14,"رَأَوَاْ"]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes(needle))!;
    const alif=word.letters.at(-1)!;
    expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===alif.start)).toBe(true);
  }
  const v=annotateVerse(11,71,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("وَأَنَا"))!;
  const stopped=annotateVerse(11,71,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:word.index});
  expect(stopped.annotations.some(x=>x.rule==="silent"&&x.range[0]===word.letters.at(-1)!.start)).toBe(false);
  const adu=annotateVerse(2,96,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const tanwin=tokenize(adu.text,{profile:"kfgqpc"}).words.find(w=>[...adu.text].slice(w.start,w.end).join("").includes("عَدُوّ"))!;
  expect(tanwin).toBeDefined();
  const tanwinStop=annotateVerse(2,96,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:tanwin.index});
  expect(tanwinStop.annotations.some(x=>x.rule==="silent"&&x.range[0]===tanwin.letters.at(-1)!.start)).toBe(false);
  expect(tanwinStop.annotations.some(x=>x.rule==="madd-iwad"&&x.range[0]>=tanwin.start&&x.range[1]<=tanwin.end)).toBe(true);
});
it.skipIf(!corpus)("recognizes the independently corroborated extra alif in the aḏbaḥ form",()=>{
  // This spelling is attested once in the supplied corpus.
  const v=annotateVerse(27,21,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("لَأَاْذْبَح"))!;
  expect(word).toBeDefined();
  const alif=word.letters[2]!;
  const annotation=v.annotations.find(x=>x.rule==="silent"&&x.range[0]===alif.start);
  expect(annotation?.confidence).toBe("certain");
  expect(annotation?.citation.lines).toContain(1000);
  const near=annotateVerse(5,3,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const ammin=tokenize(near.text,{profile:"kfgqpc"}).words[15]!;
  expect(near.annotations.some(x=>x.rule==="silent"&&x.range[0]>=ammin.start&&x.range[1]<=ammin.end)).toBe(false);
});
it.skipIf(!corpus)("classifies other written seats without silencing pronounced alifs",()=>{
  for(const [s,a,needle,position] of [[2,258,"مِاْئَة",1],[8,66,"مِاْئَتَيْن",1],[5,20,"أَبْنَٰٓؤُاْ",-1],[2,274,"اَ۬لرِّبَوٰاْ",-1],[4,175,"اِ۪مْرُؤٌاْ",-1],[44,32,"بَلَٰٓؤٞاْ",-1]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes(needle))!;
    expect(word).toBeDefined();
    const letter=position===-1?word.letters.at(-1)!:word.letters[position]!;
    expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===letter.start)).toBe(true);
  }
  const v=annotateVerse(2,21,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  const water=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").startsWith("مَآء"))!;
  expect(water).toBeDefined();
  expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===water.letters[1]!.start)).toBe(false);
});
it.skipIf(!corpus)("keeps the long alif of dhawā, unlike the plural separator",()=>{
  // The dual dhawā occurs at these two sites in the supplied corpus.
  for(const [s,a] of [[5,97],[5,108]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("")==="ذَوَا")!,alif=w.letters.at(-1)!;
    expect(w).toBeDefined();
    expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===alif.start)).toBe(false);
    expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===alif.start&&x.counts===2)).toBe(true);
    const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index});
    expect(stop.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===alif.start&&x.counts===2)).toBe(true);
  }
});
it.skipIf(!corpus)("marks the written alif after a moving subjunctive wāw as a separator",()=>{
  for(const [s,a,needle] of [[2,235,"يَعْفُوَا"],[13,31,"لِّتَتْلُوَا"],[18,14,"نَّدْعُوَا"],[27,94,"اَتْلُوَا"],[47,5,"لِّيَبْلُوَا"],[47,32,"وَنَبْلُوَا"]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes(needle))!;
    expect(w).toBeDefined();
    const alif=w.letters.at(-1)!;
    expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===alif.start)).toBe(true);
    expect(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===alif.start)).toBe(false);
    const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index});
    expect(stop.annotations.some(x=>x.rule==="silent"&&x.range[0]===alif.start)).toBe(true);
  }
});
