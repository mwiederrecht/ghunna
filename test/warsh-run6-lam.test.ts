import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json", corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
function get(s:number,a:number,needle:string, stop=false) {
 const x=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!}),c=[...x.text],w=tokenize(x.text,{profile:"kfgqpc"}).words.find(w=>c.slice(w.start,w.end).join("").includes(needle));expect(w).toBeDefined();
 const result=stop?annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w!.index}):x;
 return result.annotations.filter(a=>a.range[0]>=w!.start&&a.range[0]<w!.end);
}
describe.skipIf(!corpus)("open lām after ṣād",()=>{
 it("derives the open lām even when fatḥ-tanwīn is written on the alif",()=>{
  expect(get(6,115,"مُفَصَّلا").some(a=>a.rule==="lam-taghliz")).toBe(true);
  expect(get(2,124,"مُصَلّى").some(a=>a.rule==="lam-taghliz")).toBe(true);
  expect(get(87,12,"يَصْلَى").some(a=>a.rule==="lam-taghliz")).toBe(true);
 });
 it("couples stop weights with the chosen inclination",()=>{
  const annotations=get(2,124,"مُصَلّى",true);expect(annotations.some(a=>a.rule==="lam-tarqiq"&&a.wajh?.selected==="tarqiq")).toBe(true);
  expect(annotations.some(a=>a.rule==="dhawat-al-ya"&&a.wajh?.selected==="taqlil")).toBe(true);
 });
 it("exposes both source-attested coupled readings when the selected badal permits them",()=>{
  for(const [s,a] of [[17,18],[88,4],[92,15],[111,3]]) {
   const r=annotateVerse(s!,a!,{riwayah:{...WARSH_AZRAQ,maddBadal:6,dhawatAlYa:"fath"},corpus:corpus!});
   const lam=r.annotations.find(x=>x.rule==="lam-taghliz"&&x.derivation.includes("fatḥ of this yāʾ-derived"));
   expect(lam?.wajh).toEqual({selected:"taghliz",options:["taghliz","tarqiq"]});
   expect(lam?.confidence).toBe("certain");
   expect(r.annotations.some(x=>x.rule==="dhawat-al-ya"&&x.wajh?.selected==="fath"&&x.confidence==="certain")).toBe(true);
  }
  // A kasrah on ṣād is outside the heavy-lām rule.
  expect(get(41,2,"فُصِّلَ").some(x=>x.rule==="lam-taghliz")).toBe(false);
 });
});
