import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("flags the disputed origin of the unhamzated form",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  // Shāṭibiyyah 1114 establishes the readings; al-Wāfī on 220 records
  // differing derivations from hamzah and wāw.
  for(const [surah,ayah] of [[90,20],[104,8]] as const){
    const verse=annotateVerse(surah,ayah,{riwayah:WARSH_AZRAQ,corpus});
    const word=tokenize(verse.text,{profile:"kfgqpc"}).words[2]!;
    const waw=word.letters[1]!;
    const annotations=verse.annotations.filter(x=>x.rule==="ibdal-hamzah"&&x.range[0]===waw.start);
    expect(annotations,`${surah}:${ayah}`).toHaveLength(1);
    expect(annotations[0]!.confidence).toBe("flagged");
    expect(annotations[0]!.citation.lines).toEqual(expect.arrayContaining([220,1114]));
  }
});
