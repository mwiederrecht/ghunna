import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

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
      const riwayah={...WARSH_AZRAQ,raTanwinFath:selected};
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
