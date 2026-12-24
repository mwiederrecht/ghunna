import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { independentHafsWords } from "../tools/riwayat/independent-ibdal.js";
import { compareHafsSources } from "../tools/riwayat/alignment-ledger.js";

const warsh="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const hafs="vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(warsh)||!existsSync(hafs))(
  "preserves the independent Ḥafṣ small-mīm spelling before bāʾ",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warsh,"utf8")));
    const independent=independentHafsWords(corpus);
    const source=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)source.set(`${s}:${a}`,text);
    }
    // Shāṭibiyyah 290; al-Wāfī c172. The two editions write the same
    // tanwīn differently before bāʾ; source hints are diagnostic only.
    for(const [s,a,i] of [[7,165,14],[37,11,11]] as const){
      const tanzil=tokenize(source.get(`${s}:${a}`)!).words;
      const kfg=independent.get(`${s}:${a}`)?.[i];
      expect(kfg,`${s}:${a}:${i}`).toBeDefined();
      const next=tanzil[i+1]??tokenize(source.get(`${s}:${a+1}`)!).words[0];
      expect(next?.letters[0]?.base).toBe(0x628);
      expect(compareHafsSources(tanzil[i]!,kfg!,true),`${s}:${a}:${i}`).toBe("iqlab-sign");
      expect(compareHafsSources(tanzil[i]!,kfg!,false),`${s}:${a}:${i}`).toBe("different");
    }
  });
