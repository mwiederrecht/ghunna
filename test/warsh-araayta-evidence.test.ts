import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("confirms the interrogative medial hamzah and its two cited readings",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[6,41,9],[10,50,10],[53,19,6],[107,1,4]] as const){
    for(const selected of ["ibdal","tashil"] as const){
      const riwayah={...WARSH_AZRAQ,araayta:selected};
      const v=annotateVerse(s,a,{riwayah,corpus});
      const ann=v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ann?.citation.lines).toEqual([183,184,638]);
      expect(ann?.wajh).toEqual({selected,options:["ibdal","tashil"]});
    }
  }
  // Without the aligned source, the printed form alone remains a candidate.
  const v=annotateVerse(107,1,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words[0]!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
});

it.skipIf(!existsSync(path))("retains both stop choices where the source form is confirmed",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[96,9,4],[96,11,4],[96,13,5],[107,1,4]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
    for(const selected of ["tashil","ibdal-dani"] as const){
      const riwayah={...WARSH_AZRAQ,araaytaStop:selected};
      const stop=annotateVerse(s,a,{riwayah,corpus,stopAt:word.index});
      const ann=stop.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ann?.wajh).toEqual({selected,options:["tashil","ibdal-dani"]});
      if(selected==="ibdal-dani")expect(stop.annotations.some(x=>x.rule==="madd-lin"&&x.counts===4&&x.confidence==="certain")).toBe(true);
    }
  }
});
