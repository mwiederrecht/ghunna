import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { availableBadal,availableDhawat,availableLin,warshChoices } from "../src/riwayat/warsh/tahrirat.js";

const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows:{sura_no:number;aya_no:number}[]=existsSync(path)?JSON.parse(readFileSync(path,"utf8")):[];
const corpus=rows.length?loadRiwayahCorpus(rows):undefined;
const combinations=[[2,"fath",4],[4,"taqlil",4],[6,"fath",4],[6,"fath",6],[6,"taqlil",4],[6,"taqlil",6]] as const;
const configurations=combinations.flatMap(([badal,dhawat,lin])=>[false,true].map(stricterTahrirat=>{
  const riwayah={...WARSH_AZRAQ,maddBadal:badal,dhawatAlYa:dhawat,maddLinMahmuz:lin,stricterTahrirat};
  const choices=warshChoices(riwayah);
  return {badal,dhawat,lin,riwayah,choices,allowed:{
    "madd-badal":availableBadal(choices).map(x=>`${x} ḥarakāt`),
    "madd-lin-mahmuz":availableLin(choices).map(x=>`${x} ḥarakāt`),
    "dhawat-al-ya":availableDhawat(choices),
  }};
}));

// All 6,214 verses and all six configurations, with and without the optional
// project-supplied table, are checked. Chunks keep the
// worker responsive and bound each test's runtime without reducing coverage.
for(let start=0;start<6214;start+=500) it.skipIf(!corpus)(
  `keeps coupled options compatible for verses ${start+1}–${Math.min(start+500,6214)}`,async()=>{
    expect(rows).toHaveLength(6214);
    const issues:string[]=[];
    let processed=0;
    for(let i=start;i<Math.min(start+500,rows.length);i++){
      const row=rows[i]!;
      for(const {badal,dhawat,lin,riwayah,choices,allowed:allowedByRule} of configurations){
        if(++processed%100===0)await new Promise<void>(resolve=>setImmediate(resolve));
        const annotations=annotateVerse(row.sura_no,row.aya_no,{riwayah,corpus:corpus!}).annotations;
        for(const a of annotations){
          if(!a.tahrirat||!a.wajh)continue;
          const allowed:readonly string[]|undefined=a.rule==="madd-badal"?allowedByRule["madd-badal"]:
            a.rule==="madd-lin-mahmuz"?allowedByRule["madd-lin-mahmuz"]:
            a.rule==="dhawat-al-ya"?allowedByRule["dhawat-al-ya"]:undefined;
          if(!allowed)continue;
          const compatible=(option:string):boolean=>{
            if(a.rule==="madd-lin-mahmuz"&&(option==="qasr"||option==="tawassut"))return option==="qasr"||choices.badal===4;
            if(a.rule==="madd-badal"&&option==="qasr-only: 2 ḥarakāt")return true;
            if(a.rule==="madd-badal"&&option.startsWith("three-lengths: "))return allowed.includes(option.slice("three-lengths: ".length));
            return allowed.includes(option);
          };
          if(!a.wajh.options.includes(a.wajh.selected)||a.wajh.options.some(x=>!compatible(x)))
            issues.push(`${row.sura_no}:${row.aya_no}@${a.range[0]} ${badal}/${dhawat}/${lin} ${a.rule} ${JSON.stringify(a.wajh)}`);
          // Numeric ordinary readings and the optional yāʾ alifs must list
          // every compatible alternative, not merely a compatible subset.
          const numeric=a.wajh.options.every(x=>/^\d ḥarakāt$/.test(x));
          if((a.rule==="dhawat-al-ya"||numeric)&&
              JSON.stringify([...a.wajh.options].sort())!==JSON.stringify([...allowed].sort()))
            issues.push(`${row.sura_no}:${row.aya_no}@${a.range[0]} missing options ${badal}/${dhawat}/${lin} ${a.rule} ${JSON.stringify(a.wajh)}`);
        }
      }
    }
    expect(issues).toEqual([]);
  },120_000);
