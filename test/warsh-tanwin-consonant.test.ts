import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("does not treat the consonant before a written tanwīn seat as a long yāʾ",()=>{
  for(const [s,a,needle] of [[3,193,"مُنَادِياٗ"],[13,19,"رَّابِياٗ"],[25,31,"هَادِياٗ"]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes(needle))!;
    expect(word).toBeDefined();
    const yeh=word.letters.at(-2)!;
    expect(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===yeh.start)).toBe(false);
    const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:word.index});
    expect(stopped.annotations.some(x=>x.rule==="madd-iwad"&&x.range[0]===yeh.start)).toBe(true);
  }
  // Here another consonant intervenes before the tanwīn alif, so ī is long.
  const v=annotateVerse(4,136,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"stop"});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
  expect(v.annotations.some(x=>x.rule==="madd-tabii"&&x.range[0]===word.letters[2]!.start)).toBe(true);
});
