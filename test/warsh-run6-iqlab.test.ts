import { existsSync,readFileSync } from "node:fs";
import { describe,expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotate } from "../src/engine.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
describe.skipIf(!corpus)("iqlāb evidence exceptions",()=>{
  it("uses the aligned tanwīn in jadalan bal even without a small mīm",()=>{
    const v=annotateVerse(43,58,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const annotation=v.annotations.find(x=>x.rule==="iqlab");
    expect(annotation?.confidence).toBe("certain");
    expect(annotation?.citation.lines).toContain(290);
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=annotation!.range[0]&&w.end>annotation!.range[0])!;
    expect(annotateVerse(43,58,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:word.index}).annotations.some(x=>x.rule==="iqlab"&&x.range[0]===annotation!.range[0])).toBe(false);
  });
  it("uses the before-Barāʾah boundary choice for the printed small mīm",()=>{
    const paused=annotateVerse(8,76,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const joined=annotateVerse(8,76,{riwayah:{...WARSH_AZRAQ,beforeBaraa:"wasl"},corpus:corpus!});
    expect(paused.annotations.some(x=>x.rule==="iqlab"&&x.range[0]>200)).toBe(false);
    expect(joined.annotations.some(x=>x.rule==="iqlab"&&x.range[0]>200)).toBe(true);
  });
  it("confirms verse-boundary tanwīn against its aligned source and suppresses iqlāb at a stop",()=>{
    for(const [s,a,offset] of [[4,136,172],[4,156,289],[25,10,133],[32,9,69],[37,11,103],[37,36,67],[37,45,39],[48,11,322],[50,4,71],[74,50,20],[80,14,23],[85,20,34]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const ann=v.annotations.find(x=>x.rule==="iqlab"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a}`).toBe("certain");
      expect(ann?.citation.lines).toContain(290);
      expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"stop"}).annotations.some(x=>x.rule==="iqlab"&&x.range[0]===offset)).toBe(false);
      expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"both"}).annotations.find(x=>x.rule==="iqlab"&&x.range[0]===offset)?.appliesIn).toBe("wasl");
    }
    const raw=annotate("حَفِيظُۢ",{riwayah:WARSH_AZRAQ,followingText:"بَلْ"});
    expect(raw.find(x=>x.rule==="iqlab")?.confidence).toBe("flagged");
  });
  it("uses Nāfiʿ's source-attested inflection for musakhkharāt before bāʾ",()=>{
    // Al-Wāfī names both occurrences, in al-Aʿrāf and al-Naḥl.
    for(const [s,a,offset] of [[7,53,224],[16,12,87]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const ann=v.annotations.find(x=>x.rule==="iqlab"&&x.range[0]===offset);
      expect(ann?.confidence).toBe("certain");
      expect(ann?.citation.lines).toEqual([290,687,688]);
      const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(x=>x.start<=offset&&offset<x.end)!;
      expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w.index}).annotations.some(x=>x.rule==="iqlab"&&x.range[0]===offset)).toBe(false);
    }
  });
});
