import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { stopVowelConfidence } from "../src/riwayat/warsh/stop-vowel.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("confirms stop options from an explicit original tanwīn",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [s,a,vowel] of [[2,6,"damm"],[2,19,"damm"],[2,28,"damm"],[2,35,"kasr"],[2,106,"kasr"],[2,119,"kasr"]] as const){
    const choices=vowel==="damm"?["sukun","rawm","ishmam"]:["sukun","rawm"];
    for(const selected of choices){
      const riwayah={...WARSH_AZRAQ,stopVowel:selected as "sukun"|"rawm"|"ishmam"};
      const v=annotateVerse(s,a,{riwayah,corpus,mode:"stop"});
      const ann=v.annotations.find(x=>x.rule==="waqf-vowel");
      expect(ann?.confidence,`${s}:${a} ${selected}`).toBe("certain");
      expect(ann?.citation.lines).toContain(370);
      expect(ann?.wajh).toEqual({selected,options:choices});
      if(selected!=="sukun")expect(v.annotations.some(x=>x.rule===selected&&x.confidence==="certain")).toBe(true);
    }
  }
  const v=annotateVerse(2,6,{riwayah:WARSH_AZRAQ,corpus});
  const word=tokenize(v.text,{profile:"kfgqpc"}).words.at(-1)!;
  const raw=[...v.text].slice(word.start,word.end).join("");
  // Explicit grammatical tanwīn in Warsh proves the vowel independently;
  // an aligned Ḥafṣ form can have a different case in a farsh reading.
  expect(annotate(raw,{riwayah:WARSH_AZRAQ,mode:"stop"}).find(x=>x.rule==="waqf-vowel")?.confidence).toBe("certain");
  const mismatched=tokenize(raw,{profile:"kfgqpc"}).words[0]!;
  mismatched.letters.at(-1)!.tanwin="kasr";
  expect(stopVowelConfidence(word,mismatched)).toBe("certain");
});
