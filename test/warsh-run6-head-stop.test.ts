import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
describe.skipIf(!corpus)("restored verse-ending alif",()=>{
  it("restores taqlīl at the stop, including previously unlisted stems",()=>{
    for(const [s,a] of [[20,3],[20,6],[20,22],[53,30],[79,16],[87,1],[92,17]] as const){
      const stop=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"stop"});
      const both=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,mode:"both"});
      expect(stop.annotations.some(x=>x.rule==="taqlil" && x.citation.lines.includes(315))).toBe(true);
      expect(both.annotations.some(x=>x.rule==="taqlil" && x.appliesIn==="waqf")).toBe(true);
    }
  });
  it("does not turn the hamzah of al-lāʾī into an inclined vowel",()=>{
    const v=annotateVerse(33,4,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:11});
    const reading=v.annotations.find(x=>x.rule==="ibdal-hamzah"&&x.citation.lines.includes(965));
    expect(reading?.wajh?.options).toEqual(["ibdal-6","rawm-tashil-6","rawm-tashil-2"]);
    expect(v.annotations.some(x=>x.rule==="taqlil"&&x.range[0]===reading?.range[0])).toBe(false);
  });
  it("offers both fatḥ and taqlīl before feminine hāʾ at these verse endings",()=>{
    for(const [s,a] of [[79,27],[79,30],[79,31],[79,32],[79,43],[79,44],[91,2],[91,3],[91,5],[91,6],[91,9],[91,10],[91,11],[91,12]] as const){
      const v=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,maddBadal:6},corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
      const reading=v.annotations.find(x=>x.rule==="dhawat-al-ya"&&x.range[0]>=word.start&&x.range[1]<=word.end);
      expect(reading?.wajh?.selected).toBe("taqlil");
      expect(reading?.wajh?.options).toEqual(["fath", "taqlil"]);
      expect(reading?.tahrirat).toBeDefined();
      const open=annotateVerse(s,a,{riwayah:{...WARSH_AZRAQ,maddBadal:6,dhawatAlYa:"fath"},corpus:corpus!});
      const alternative=open.annotations.find(x=>x.rule==="dhawat-al-ya"&&x.range[0]===reading?.range[0]&&x.range[1]===reading?.range[1]);
      expect(alternative?.wajh).toEqual({selected:"fath",options:["fath","taqlil"]});
    }
  });
});
