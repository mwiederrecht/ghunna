import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("drops the final alif of lākinnā in connection but restores it at a stop",()=>{
  // Al-Wāfī f275 on 839 names this singleton word explicitly.
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const v=annotateVerse(18,37,{riwayah:WARSH_AZRAQ,corpus}),w=tokenize(v.text,{profile:"kfgqpc"}).words[0]!,alif=w.letters.at(-1)!;
  expect(v.annotations.some(x=>x.rule==="silent"&&x.range[0]===alif.start&&x.citation.lines.includes(839))).toBe(true);
  expect(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===alif.start)).toBe(false);
  const stop=annotateVerse(18,37,{riwayah:WARSH_AZRAQ,corpus,stopAt:0});
  expect(stop.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===alif.start&&x.counts===2)).toBe(true);
  const both=annotate("لَّٰكِنَّا",{riwayah:WARSH_AZRAQ,mode:"both",followingText:"هُوَ"});
  expect(both.some(x=>x.rule==="silent"&&x.appliesIn==="wasl")).toBe(true);
  expect(both.some(x=>x.rule==="madd-tabii"&&x.range[0]===9&&x.appliesIn==="waqf")).toBe(true);
  expect(annotate("إِنَّا هُوَ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="silent"&&x.citation.lines.includes(839))).toBe(false);
  for(const [s,a] of [[6,158],[34,31],[37,169]] as const){
    const other=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    // Lakunnā has ḍammah on kāf; its final alif is not this exception.
    expect(other.annotations.some(x=>x.rule==="silent"&&x.citation.lines.includes(839))).toBe(false);
  }
});
