import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("offers fatḥ and taqlīl in suqyāhā, 91:13",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for(const [selected,badal] of [["taqlil",4],["fath",6]] as const){
    const riwayah={...WARSH_AZRAQ,dhawatAlYa:selected,maddBadal:badal};
    const result=annotateVerse(91,13,{riwayah,corpus});
    const matches=result.annotations.filter(x=>x.rule==="dhawat-al-ya"&&x.citation.lines.includes(314));
    expect(matches).toHaveLength(1);
    expect(matches[0]?.wajh?.selected).toBe(selected);
    expect(matches[0]?.wajh?.options).toContain(selected);
  }
});
