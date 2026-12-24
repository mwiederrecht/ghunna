import { existsSync } from "node:fs";
import { expect,it } from "vitest";
import { alignmentCorpusSummaries } from "../tools/riwayat/alignment-corpus-summary.js";

const paths=["vendor/riwayat/kfgqpc/soosi/SoosiData09.json","vendor/riwayat/kfgqpc/warsh/warshData_v10.json"];
it.skipIf(!paths.every(existsSync))("records both al-Sūsī tokens when one Ḥafṣ word is divided",()=>{
  const summary=alignmentCorpusSummaries(true,["soosi"])[0]!;
  const entries=new Map(summary.apiGapDetails!.map(site=>[site.ref,site]));
  for(const ref of ["2:259:9","2:259:10"])
    expect(entries.get(ref),ref).toMatchObject({kind:"division",hafs:["2:260:9"]});
},60_000);
