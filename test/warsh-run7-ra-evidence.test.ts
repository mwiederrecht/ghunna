import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";

const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("settles rāʾ weight when the aligned word independently confirms fatḥ tanwīn",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for (const [s,a,offset,rule] of [[19,13,4,"ra-tafkhim"],[19,31,4,"ra-tafkhim"],[25,10,132,"ra-tafkhim"],
    [17,17,101,"ra-tarqiq"],[17,30,97,"ra-tarqiq"],[17,96,89,"ra-tarqiq"],[48,11,321,"ra-tarqiq"]] as const) {
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const ra=v.annotations.find(x=>x.rule===rule&&x.range[0]===offset);
    expect(ra?.confidence,`${s}:${a}`).toBe("certain");
    expect(ra?.citation.lines.some(x=>[343,349,352,353].includes(x))).toBe(true);
  }
  // The same written form without aligned source evidence is not promoted.
  const v=annotateVerse(17,17,{riwayah:WARSH_AZRAQ,corpus});
  const words=tokenize(v.text,{profile:"kfgqpc"}).words, word=words.find(w=>w.start<=101&&101<w.end)!;
  const text=[...v.text].slice(word.start,words[word.index+1]!.end).join("");
  expect(annotate(text,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="ra-tarqiq")?.confidence).toBe("flagged");
});

it.skipIf(!existsSync(path))("treats the cited rāʾ alternatives as certain choices, not uncertain readings",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for (const [s,a,offset] of [[2,199,104],[18,69,94],[18,70,134]] as const) {
    for (const selected of ["tafkhim","tarqiq"] as const) {
      const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,raTanwinFath:selected};
      const v=annotateVerse(s,a,{riwayah,corpus});
      const ra=v.annotations.find(x=>x.rule===`ra-${selected}`&&x.range[0]===offset);
      expect(ra?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ra?.citation.lines).toContain(346);
      expect(ra?.wajh).toEqual({selected,options:["tafkhim","tarqiq"]});
    }
  }
  // Each of these named alternatives has only one occurrence in the corpus.
  for (const [s,a,offset,parameter,line] of [[6,71,195,"raHayran",347],[26,63,95,"raFirq",351]] as const) {
    for (const selected of ["tafkhim","tarqiq"] as const) {
      const riwayah={...WARSH_AZRAQ,[parameter]:selected};
      const ra=annotateVerse(s,a,{riwayah,corpus}).annotations.find(x=>x.rule===`ra-${selected}`&&x.range[0]===offset);
      expect(ra?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ra?.citation.lines).toContain(line);
      expect(ra?.wajh?.options).toEqual(expect.arrayContaining(["tafkhim","tarqiq"]));
    }
  }
});

it.skipIf(!existsSync(path))("checks the seventeen tanwīn rāʾ places and ḥayrān individually",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // Shāṭibiyyah 346 and al-Wāfī c191; ḥayrān is on 347 and c192.
  const sites: [number,number,number][]=[[2,199,104],[18,69,94],[18,70,134],[18,82,82],[18,87,140],
    [20,97,98],[20,98,68],[20,110,132],[21,48,71],[25,22,94],[25,53,122],[25,54,73],
    [33,41,62],[37,3,20],[37,168,24],[65,10,152],[77,5,21]];
  expect(sites).toHaveLength(17);
  for(const [s,a,offset] of sites)for(const selected of ["tafkhim","tarqiq"] as const){
    const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,raTanwinFath:selected};
    const annotation=annotateVerse(s,a,{riwayah,corpus}).annotations.find(x=>x.range[0]===offset&&x.rule===`ra-${selected}`);
    expect(annotation?.citation.lines,`${s}:${a}`).toContain(346);
    expect(annotation?.wajh,`${s}:${a}`).toEqual({selected,options:["tafkhim","tarqiq"]});
  }
  for(const selected of ["tafkhim","tarqiq"] as const){
    const riwayah={...WARSH_AZRAQ,raHayran:selected};
    const annotation=annotateVerse(6,71,{riwayah,corpus}).annotations.find(x=>x.range[0]===195&&x.rule===`ra-${selected}`);
    expect(annotation?.citation.lines).toContain(347);
    expect(annotation?.wajh).toEqual({selected,options:["tafkhim","tarqiq"]});
  }
});

it.skipIf(!existsSync(path))("keeps both rāʾs light at the single bi-shararin site in waṣl and waqf",()=>{
  const rows: {sura_no:number;aya_no:number}[]=JSON.parse(readFileSync(path,"utf8"));
  const corpus=loadRiwayahCorpus(rows);
  const sites: {s:number;a:number;index:number;ra:number[]}[]=[];
  for(const row of rows.filter(x=>x.sura_no===77)){
    const words=tokenize(corpus.get(row.sura_no,row.aya_no)!,{profile:"kfgqpc"}).words;
    for(const w of words)if(w.letters.map(l=>String.fromCodePoint(l.base)).join("").endsWith("بشرر"))
      sites.push({s:row.sura_no,a:row.aya_no,index:w.index,ra:w.letters.filter(l=>l.base===0x0631).map(l=>l.start)});
  }
  expect(sites).toHaveLength(1);
  const site=sites[0]!;
  expect(site.ra).toHaveLength(2);
  for(const stopVowel of ["sukun","rawm"] as const){
    const riwayah={...WARSH_AZRAQ,stopVowel};
    const result=annotateVerse(site.s,site.a,{riwayah,corpus,stopAt:site.index});
    for(const offset of site.ra){
      const light=result.annotations.find(x=>x.rule==="ra-tarqiq"&&x.range[0]===offset);
      expect(light?.citation.lines).toContain(offset===site.ra[0]||stopVowel==="sukun"?347:355);
      expect(result.annotations.some(x=>x.rule==="ra-tafkhim"&&x.range[0]===offset)).toBe(false);
    }
  }
});

it.skipIf(!existsSync(path))("checks each optional Miṣr and qiṭr stop",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // Shāṭibiyyah 355–357 and al-Wāfī c199.
  const cases = [
    ...[[10,87],[12,21],[12,99],[43,50]].map(([s,a])=>({s:s!,a:a!,stem:"مصر",key:"raMisrStop" as const})),
    {s:34,a:12,stem:"قطر",key:"raQitrStop" as const},
  ];
  for(const site of cases){
    const words=tokenize(corpus.get(site.s,site.a)!,{profile:"kfgqpc"}).words;
    const matches=words.filter(w=>tanwinSkeleton(w).endsWith(site.stem));
    expect(matches,`${site.s}:${site.a}`).toHaveLength(1);
    const word=matches[0]!,ra=[...word.letters].reverse().find(l=>l.base===0x0631)!;
    for(const selected of ["tafkhim","tarqiq"] as const){
      const riwayah={...WARSH_AZRAQ,[site.key]:selected};
      const annotations=annotateVerse(site.s,site.a,{riwayah,corpus,stopAt:word.index}).annotations;
      const result=annotations.find(x=>x.rule===`ra-${selected}`&&x.range[0]===ra.start);
      expect(result?.citation.lines,`${site.s}:${site.a}`).toContain(357);
      expect(result?.wajh?.selected,`${site.s}:${site.a}`).toBe(selected);
      expect([...(result?.wajh?.options??[])].sort()).toEqual(["tafkhim","tarqiq"]);
    }
  }
});
