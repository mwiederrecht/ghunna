import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe.skipIf(!corpus)("source-aligned naql", () => {
  it("finds transfer after aligned jussives and particles", () => {
    for (const [s,a,needle] of [[2,195,"يَكُنَ"],[3,75,"مَنَ"],[5,50,"تَتَّبِعَ"],[7,193,"أَمَ"],[11,69,"تَخَفِ"],[3,15,"قُلَ"]] as const) {
      const v = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}), cps=[...v.text];
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>cps.slice(w.start,w.end).join("").includes(needle));
      expect(w,`${s}:${a}`).toBeDefined();
      expect(v.annotations.some(x=>x.rule==="naql"&&x.range[0]>=w!.start&&x.range[0]<w!.end),`${s}:${a}`).toBe(true);
      const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w!.index});
      expect(stop.annotations.some(x=>x.rule==="naql"&&x.range[0]>=w!.start&&x.range[0]<w!.end),`${s}:${a} stop`).toBe(false);
    }
  });
  it("handles the transferred article vowel after li or la, and āl-āna", () => {
    for (const [s,a,needle] of [[12,5,"لِلِانس"],[17,107,"لِلَاذْق"],[93,4,"وَلَلَاخ"],[10,51,"ءَالَٰنَ"],[10,91,"ءَالَٰنَ"]] as const) {
      const v = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}), cps=[...v.text];
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>cps.slice(w.start,w.end).join("").includes(needle));
      expect(w,`${s}:${a}`).toBeDefined();
      expect(v.annotations.some(x=>x.rule==="naql"&&x.range[0]>=w!.start&&x.range[0]<w!.end),`${s}:${a}`).toBe(true);
      if(s!==10)expect(v.annotations.find(x=>x.rule==="naql"&&x.range[0]>=w!.start&&x.range[0]<w!.end)?.confidence,`${s}:${a}`).toBe("certain");
    }
    const v=annotateVerse(93,4,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(v.annotations.some(x=>x.rule==="madd-badal"&&x.derivation.includes("source form"))).toBe(true);
    const near=annotateVerse(2,1,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(near.text,{profile:"kfgqpc"}).words.find(w=>w.letters.map(l=>String.fromCodePoint(l.base)).join("")==="للمتقين")!;
    expect(word).toBeDefined();
    expect(near.annotations.some(x=>x.rule==="naql"&&x.range[0]>=word.start&&x.range[0]<word.end)).toBe(false); // the following source letter is mīm, not hamzah
  });
  it("handles līn wāw and a sourced Warsh farsh form", () => {
    for (const [s,a,needle] of [[37,14,"رَأَوَا"],[37,69,"أَلْفَوَا"],[54,2,"يَّرَوَا"],[43,23,"قُلَ"]] as const) {
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}),cps=[...v.text];
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>cps.slice(w.start,w.end).join("").includes(needle));
      expect(w,`${s}:${a}`).toBeDefined();
      expect(v.annotations.some(x=>x.rule==="naql"&&x.range[0]>=w!.start&&x.range[0]<w!.end),`${s}:${a}`).toBe(true);
    }
    for(const [s,a,needle] of [[2,244,"تَوَلَّوِا"],[3,172,"وَاتَّقَوَا"],[4,89,"وَأَلْقَوِا"]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}),cps=[...v.text];
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(x=>cps.slice(x.start,x.end).join("").includes(needle))!;
      expect(v.annotations.find(x=>x.rule==="naql"&&x.range[0]>=w.start&&x.range[0]<w.end)?.confidence,`${s}:${a}`).toBe("certain");
      expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index}).annotations.some(x=>x.rule==="naql"&&x.range[0]>=w.start&&x.range[0]<w.end)).toBe(false);
    }
    expect(annotate("تَوَلَّوِاْ اِلَّا",{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="naql")?.confidence).toBe("flagged"); // no aligned source
  });
  it("emits one naql, while retaining badal, for contracted lil-īmān",()=>{
    for(const [s,a,offset] of [[3,167,213],[3,193,52],[49,17,134]] as const){
      for(const mode of ["continue","stop","both"] as const){
        const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode});
        expect(v.annotations.filter(x=>x.rule==="naql"&&x.range[0]===offset),`${s}:${a} ${mode}`).toHaveLength(1);
        const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
        const ya=word.letters.find(l=>l.base===0x064a)!;
        const badals=v.annotations.filter(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[0]<word.end);
        expect(badals,`${s}:${a} ${mode}`).toHaveLength(1);
        expect(badals[0]!.range,`${s}:${a} ${mode}`).toEqual([ya.start,ya.end]);
      }
    }
  });
  it("uses the original final sound rather than the visible matching vowel", () => {
    const options={riwayah:WARSH_AZRAQ};
    const word="نَزَلَ اَحَدٞ";
    const source=tokenize("نَزَلَ أَحَدٌ").words;
    expect(annotate(word,{...options,alignedSourceWords:source}).some(x=>x.rule==="naql"&&x.derivation.includes("aligned source"))).toBe(false); // final lām was moving
    const sakin=tokenize("مِنْ أَحَدٍ").words;
    expect(annotate("مِنَ اَحَدٖ",{...options,alignedSourceWords:sakin}).some(x=>x.rule==="naql")).toBe(true);
  });
  it("marks corroborated transfers certain and retains unresolved vowel differences",()=>{
    for(const [s,a,needle] of [[2,195,"يَكُنَ"],[3,15,"قُلَ"],[5,50,"تَتَّبِعَ"]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}),cps=[...v.text];
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(x=>cps.slice(x.start,x.end).join("").includes(needle))!;
      const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]>=w.start&&x.range[0]<w.end);
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index}).annotations.some(x=>x.rule==="naql"&&x.range[0]>=w.start&&x.range[0]<w.end)).toBe(false);
    }
    for(const [s,a,offset] of [[13,5,62],[17,49,47],[17,98,104],[23,83,54],[37,16,44],[37,53,44],[56,50,67]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]<offset&&x.range[1]>offset);
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      expect(ann?.citation.lines).toEqual([226,791,792]);
    }
    const inKuntum=annotateVerse(43,4,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(inKuntum.annotations.find(x=>x.rule==="naql"&&x.citation.lines.includes(1020))?.confidence).toBe("certain");
    const ussisa=annotateVerse(9,110,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(ussisa.annotations.filter(x=>x.rule==="naql"&&x.citation.lines.includes(735)&&x.confidence==="certain")).toHaveLength(2);
    const qul=annotateVerse(43,23,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(qul.annotations.find(x=>x.rule==="naql"&&x.citation.lines.includes(1023))?.confidence).toBe("certain");
    const baligh=annotateVerse(65,3,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(baligh.annotations.find(x=>x.rule==="naql"&&x.citation.lines.includes(1074))?.confidence).toBe("certain");
  });
  it("uses the aligned preceding verse only when the reader joins it",()=>{
    for(const [s,a] of [[2,106],[2,107],[2,158],[2,168],[3,22],[2,284],[18,92],[51,16],[58,13]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const start=tokenize(v.text,{profile:"kfgqpc"}).words[0]!.start;
      const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]===start);
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      expect(ann?.citation.lines).toContain(226);
      const fresh=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,startFresh:true});
      expect(fresh.annotations.some(x=>x.rule==="naql"&&x.range[0]===start)).toBe(false);
    }
    const doubled=annotateVerse(58,13,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(doubled.annotations.find(x=>x.rule==="naql"&&x.range[0]===0)?.derivation).not.toContain("original following madd");
    const softened=annotateVerse(58,13,{riwayah:{...WARSH_AZRAQ,doubleHamzaFath:"tashil"},corpus:corpus!});
    expect(softened.annotations.find(x=>x.rule==="naql"&&x.range[0]===0)?.confidence).toBe("certain");
    expect(softened.annotations.find(x=>x.rule==="hamzatayn-kalima")?.wajh?.selected).toBe("tashil");
  });
});
