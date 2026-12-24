import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms collapsed hamzah pairs from the aligned source",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const groups=[[[13,5,39],[17,49,13],[19,66,23]],[[12,90,10],[37,52,9],[79,10,12]],
    [[27,62,181],[27,63,134],[27,64,107]],[[38,7,0]],[[3,15,9]]] as const;
  for(const group of groups)for(const [s,a,offset] of group){
    const ann=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}).annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toEqual(expect.arrayContaining([183,184]));
    expect(ann?.wajh).toEqual({selected:"tashil",options:["tashil"]});
  }
  // Without the aligned original, the same spelling is only a candidate.
  const v=annotateVerse(13,5,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=39&&39<w.end)!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
});

it.skipIf(!existsSync(path))("confirms the four occurrences of the cited hāʾ replacement",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[3,65,3],[3,119,3],[4,108,2],[47,39,2]] as const){
    for(const selected of ["ibdal","tashil"] as const){
      const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,haantum:selected},corpus});
      const ann=v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ann?.citation.lines).toEqual([559,560]);
      expect(ann?.wajh).toEqual({selected,options:["ibdal","tashil"]});
    }
  }
  const v=annotateVerse(3,65,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words[0]!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
});

it.skipIf(!existsSync(path))("confirms interrogative waṣl and the two hamzahs after naql",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,offset] of [[6,144,92],[6,145,69],[10,59,107],[27,61,76],[10,51,45],[10,91,2]] as const){
    for(const selected of ["ibdal","tashil"] as const){
      const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,interrogativeWasl:selected},corpus});
      const ann=v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
      expect(ann?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ann?.citation.lines).toContain(192);
      expect(ann?.wajh?.selected).toBe(s===10&&a!==59&&selected==="ibdal"?"ibdal-2":selected);
    }
  }
  // These are the two corpus occurrences in which naql precedes this pair.
  for(const [s,a,offset] of [[2,139,127],[58,13,1]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const ann=v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toContain(226);
    expect(ann?.wajh?.options).toEqual(["ibdal","tashil"]);
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
    const fresh=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,...(word.index===0?{startFresh:true}:{stopAt:word.index-1})});
    const freshPair=fresh.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===offset);
    expect(freshPair?.confidence,`${s}:${a} fresh`).toBe("certain");
    expect(freshPair?.wajh?.options).toEqual(["ibdal","tashil"]);
  }
  const v=annotateVerse(6,144,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=92&&92<w.end)!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  expect(annotate(raw,{riwayah:WARSH_AZRAQ}).find(x=>x.rule==="hamzatayn-kalima")?.confidence).toBe("flagged");
});
