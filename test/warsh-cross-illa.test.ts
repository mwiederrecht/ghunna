import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "treats the two kasrah hamzahs in al-nabīʾi illā as a junction with two awjuh",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    const options={riwayah:WARSH_AZRAQ,corpus};
    const joined=annotateVerse(33,53,options);
    const a=joined.annotations.find(x=>x.rule==="hamzatayn-kalimatayn"&&x.range[1]===75);
    expect(a?.confidence).toBe("certain");
    expect(a?.wajh).toEqual({selected:"ibdal",options:["ibdal","tashil"]});
    expect(a?.counts).toBe(6);
    expect(a?.citation.lines).toEqual([206,207,212,458,459]);
    expect(joined.annotations.some(x=>x.rule==="madd-lazim-kalimi-muthaqqal"&&x.range[0]===74&&x.counts===6)).toBe(true);
    const softened=annotateVerse(33,53,{...options,riwayah:{...WARSH_AZRAQ,doubleHamzaWords:"tashil"}});
    expect(softened.annotations.find(x=>x.rule==="hamzatayn-kalimatayn"&&x.range[1]===75)?.wajh?.selected).toBe("tashil");
    expect(softened.annotations.some(x=>x.rule==="madd-lazim-kalimi-muthaqqal"&&x.range[0]===74)).toBe(false);
    const stopped=annotateVerse(33,53,{...options,stopAt:6});
    expect(stopped.annotations.some(x=>x.rule==="hamzatayn-kalimatayn"&&x.range[1]===75)).toBe(false);
    // The article begins with waṣl and is not the exception particle illā.
    expect(annotate("جَآءَ اَ۬لْقَمَرُ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="hamzatayn-kalimatayn")).toBe(false);
  });

it("derives the illā junction without the muṣḥaf's outcome marks",()=>{
  const text="اَ۬لنَّبِےٓءِ الَّآ أَنْ";
  const select=(input:string)=>annotate(input,{riwayah:WARSH_AZRAQ})
    .filter(a=>a.rule==="hamzatayn-kalimatayn")
    .map(a=>({counts:a.counts,wajh:a.wajh,confidence:a.confidence}));
  expect(select(text)).toEqual(select(text.replace(/[\u0653\u06ea\u06ec\u06df]/gu,"")));
  expect(select(text)[0]?.counts).toBe(6);
});
