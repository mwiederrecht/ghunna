import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "identifies the alif seat before līn yāʾ in the sourced spellings",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,offset] of [[12,87,72],[12,87,123],[13,32,159],[18,24,21]] as const){
      for(const mode of ["continue","stop"] as const){
        const verse=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,mode});
        const seat=verse.annotations.find(x=>x.rule==="silent"&&x.range[0]===offset);
        expect(seat?.confidence,`${s}:${a}@${offset}`).toBe("certain");
        expect(seat?.citation.lines).toEqual([179,180]);
      }
    }
    // This ordinary shayʾ spelling has no intervening alif to classify.
    expect(annotate("شَےْءٍ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="silent")).toBe(false);
  });
