import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "treats the yāʾ before the inclined alif of al-diyār as a consonant",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a,index] of [[17,5,13],[2,83,10],[2,84,9]] as const){
      const joined=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
      const word=tokenize(joined.text,{profile:"kfgqpc"}).words[index]!;
      const ya=word.letters.find(l=>l.base===0x064a)!;
      expect(joined.annotations.some(x=>x.rule==="taqlil"&&x.range[0]>=word.start&&x.range[0]<word.end),`${s}:${a}`).toBe(true);
      expect(joined.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===ya.start),`${s}:${a}`).toBe(false);
      const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index});
      expect(stopped.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]===ya.start),`${s}:${a}`).toBe(false);
    }
    const text="اَ۬لدِّي۪ارِ";
    for(const variant of [text,text.replace(/۪/gu,"")]){
      const a=annotate(variant,{riwayah:WARSH_AZRAQ});
      const ya=tokenize(variant,{profile:"kfgqpc"}).words[0]!.letters.find(l=>l.base===0x064a)!;
      expect(a.some(x=>x.rule.startsWith("madd-")&&x.range[0]===ya.start)).toBe(false);
    }
    // These earlier long vowels remain audible even without a verse reference.
    for(const text of ["مُوس۪ىٰ","عِيس۪ىٰ","طُوب۪ىٰ"]){
      for(const variant of [text,text.replace(/۪/gu,"")])
        expect(annotate(variant,{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="madd-tabii"&&x.counts===2),text).toBe(true);
    }
    expect(annotate("مُوسْ",{riwayah:WARSH_AZRAQ}).some(x=>x.rule==="madd-tabii")).toBe(false); // explicit final sukūn
  });
