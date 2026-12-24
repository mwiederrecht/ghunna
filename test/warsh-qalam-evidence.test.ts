import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("states both transmitted nūn readings at the sole qalam opening",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const selected of ["idgham","izhar"] as const){
    const riwayah={...WARSH_AZRAQ,noonQalam:selected};
    const v=annotateVerse(68,1,{riwayah,corpus});
    const ann=v.annotations.find(x=>x.rule===(selected==="idgham"?"idgham-bighunnah":"izhar-mutlaq")&&x.citation.lines.includes(281));
    expect(ann?.confidence).toBe("certain");
    expect(ann?.wajh).toEqual({selected,options:["idgham","izhar"]});
    expect(annotateVerse(68,1,{riwayah,corpus,stopAt:0}).annotations.some(x=>x.rule===ann!.rule&&x.citation.lines.includes(281))).toBe(false);
    // Without a reference, the same shape remains a contextual inference.
    expect(annotate(v.text,{riwayah}).find(x=>x.rule===ann!.rule&&x.citation.lines.includes(281))?.confidence).toBe("flagged");
  }
});
