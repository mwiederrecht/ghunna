import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "confirms source-aligned open hamzahs before a sākin and preserves both readings",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [surah,ayah] of [[2,5],[3,20],[36,22]] as const){
      const options={corpus,riwayah:WARSH_AZRAQ};
      const a=annotateVerse(surah,ayah,options).annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.citation.lines.includes(183));
      expect(a?.confidence,`${surah}:${ayah}`).toBe("certain");
      expect(a?.wajh).toEqual({selected:"ibdal",options:["ibdal","tashil"]});
      expect(a?.counts).toBe(6);
      const b=annotateVerse(surah,ayah,{...options,riwayah:{...WARSH_AZRAQ,doubleHamzaFath:"tashil"}}).annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===a?.range[0]);
      expect(b?.wajh?.selected).toBe("tashil");
      expect(b?.counts).toBeUndefined();
    }
    // Āmannā contains one hamzah followed by an original madd, not two open hamzahs.
    expect(annotateVerse(2,7,{corpus,riwayah:WARSH_AZRAQ}).annotations.some(x=>x.rule==="hamzatayn-kalima")).toBe(false);
    // The raw spelling has no aligned original word and remains conservative.
    expect(annotate("ءَآنذَرْتَهُمُۥٓ",{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
  });

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "confirms both aʿjamiyyun readings from Ghayth al-Nafʿ",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const doubleHamzaFath of ["ibdal","tashil"] as const){
      for(const mode of ["continue","stop","both"] as const){
        const anns=annotateVerse(41,43,{corpus,riwayah:{...WARSH_AZRAQ,doubleHamzaFath},mode}).annotations;
        const a=anns.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===89);
        expect(a?.wajh).toEqual({selected:doubleHamzaFath,options:["ibdal","tashil"]});
        expect(a?.citation.lines).toEqual([183,184,185]);
        expect(a?.derivation).toContain("Ghayth");
        expect(a?.confidence).toBe("certain");
        expect(anns.some(x=>x.rule==="ibdal-hamzah"&&x.range[0]===89&&x.confidence==="certain")).toBe(doubleHamzaFath==="ibdal");
        expect(anns.some(x=>x.rule==="madd-lazim-kalimi-mukhaffaf"&&x.range[0]===89&&x.confidence==="certain")).toBe(doubleHamzaFath==="ibdal");
      }
    }
    // An open pair before sākin in andhartahum retains the ibdāl alternative.
    const near=annotateVerse(2,5,{corpus,riwayah:WARSH_AZRAQ}).annotations.find(x=>x.rule==="hamzatayn-kalima");
    expect(near?.wajh?.options).toEqual(["ibdal","tashil"]);
    expect(annotate("ءَآعْجَمِيّٞ",{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
  });
