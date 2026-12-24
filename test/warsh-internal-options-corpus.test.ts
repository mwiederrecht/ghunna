import {existsSync,readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {WARSH_AZRAQ} from '../src/riwayah.js';
import {annotateVerse} from '../src/verse.js';
import {tokenize} from '../src/tokenizer.js';
import {ALEF,LAM} from '../src/chars.js';
import {loadRiwayahCorpus} from '../src/riwayat/common/kfgqpc-corpus.js';
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
// Shāṭibiyyah 176, 179–181, 183–184, 226, 233, 355–357, 361–362,
// 374–375, 965–966. Values compare permitted individual readings; the
// separate passage tests exercise al-Qāḍī's stricter combinations. The
// changed stop-vowel classes and seven al-īmān starts are accounted for in
// docs/riwayat/warsh.md (What a stop offers), with al-Wāfī 372–375 and 230–233.
// Rawm: 49 hamzahs on a silent carrier are added (44 of them with ishmām).
// The opening letters and the junction vowels of jāhid and iltaffat drop
// out: 15 with rawm, one with ishmām. Stop length drops out on seven opening
// letters, ḥimārika, wa-bi-dārihi and fal-yuwaddi. The root mīm of fifteen
// verbs like yaḥkumu and the noun laʿnatu (24:7) gain both, yantahi (33:60),
// fānin (55:24) and ānin (55:43) gain rawm (370–373), as does yushāqqi (59:4; Abū Shāmah,
// p. 271). The 47 places of hādhihi follow the pronoun (Abū Shāmah, p. 105).
const expected = {
  "available:rawm": {
    "sites": 17573,
    "examples": [
      "1:1@0",
      "1:1@1",
      "1:1@2",
      "1:2@0",
      "1:2@1",
      "1:3@0",
      "1:3@1",
      "1:3@2",
      "1:4@1",
      "1:4@3",
      "1:7@0",
      "1:7@1"
    ]
  },
  "available:ishmam": {
    "sites": 9126,
    "examples": [
      "1:1@0",
      "1:4@1",
      "1:4@3",
      "2:1@2",
      "2:5@3",
      "2:6@1",
      "2:6@10",
      "2:6@11",
      "2:7@3",
      "2:9@2",
      "2:9@4",
      "2:9@7"
    ]
  },
  "madd-arid-lissukun": {
    "sites": 18470,
    "examples": [
      "1:1@1",
      "1:1@3",
      "1:2@0",
      "1:2@1",
      "1:3@2",
      "1:4@0",
      "1:4@2",
      "1:4@3",
      "1:5@1",
      "1:5@2",
      "1:6@0",
      "1:6@1"
    ]
  },
  "madd-lin": {
    "sites": 2349,
    "examples": [
      "1:3@1",
      "1:7@0",
      "2:1@4",
      "2:2@2",
      "2:3@4",
      "2:7@6",
      "2:18@15",
      "2:22@3",
      "2:27@0",
      "2:27@11",
      "2:32@13",
      "2:34@9"
    ]
  },
  "available:rawm (allow-all)": {
    "sites": 1926,
    "examples": [
      "2:1@5",
      "2:18@4",
      "2:19@8",
      "2:21@12",
      "2:22@11",
      "2:24@25",
      "2:25@29",
      "2:25@32",
      "2:25@36",
      "2:26@6",
      "2:26@11",
      "2:27@11"
    ]
  },
  "waqf-vowel": {
    "sites": 1926,
    "examples": [
      "2:1@5",
      "2:18@4",
      "2:19@8",
      "2:21@12",
      "2:22@11",
      "2:24@25",
      "2:25@29",
      "2:25@32",
      "2:25@36",
      "2:26@6",
      "2:26@11",
      "2:27@11"
    ]
  },
  "fresh:hamzat-wasl": {
    "sites": 956,
    "examples": [
      "2:7@7",
      "2:10@6",
      "2:21@3",
      "2:24@11",
      "2:26@16",
      "2:28@6",
      "2:29@7",
      "2:30@2",
      "2:35@14",
      "2:59@26",
      "2:60@15",
      "2:61@11"
    ]
  },
  "fresh:naql": {
    "sites": 955,
    "examples": [
      "2:7@7",
      "2:10@6",
      "2:21@3",
      "2:24@11",
      "2:26@16",
      "2:28@6",
      "2:29@7",
      "2:30@2",
      "2:35@14",
      "2:59@26",
      "2:60@15",
      "2:61@11"
    ]
  },
  "fresh:madd-badal": {
    "sites": 179,
    "examples": [
      "2:7@7",
      "2:61@11",
      "2:70@17",
      "2:93@5",
      "2:101@63",
      "2:113@27",
      "2:117@21",
      "2:125@17",
      "2:129@15",
      "2:176@14",
      "2:199@21",
      "2:199@33"
    ]
  },
  "lam-taghliz": {
    "sites": 9,
    "examples": [
      "2:26@13",
      "2:247@1",
      "6:120@10",
      "7:117@2",
      "13:23@7",
      "13:26@13",
      "16:58@4",
      "38:19@4",
      "43:16@7"
    ]
  },
  "lam-tarqiq": {
    "sites": 9,
    "examples": [
      "2:26@13",
      "2:247@1",
      "6:120@10",
      "7:117@2",
      "13:23@7",
      "13:26@13",
      "16:58@4",
      "38:19@4",
      "43:16@7"
    ]
  },
  "available:ishmam (allow-all)": {
    "sites": 419,
    "examples": [
      "2:63@9",
      "2:72@1",
      "2:74@16",
      "2:80@6",
      "2:94@1",
      "2:109@9",
      "2:111@8",
      "2:113@9",
      "2:123@3",
      "2:125@21",
      "2:125@24",
      "2:130@3"
    ]
  },
  "ra-tafkhim": {
    "sites": 5,
    "examples": [
      "10:87@7",
      "12:21@4",
      "12:99@9",
      "34:12@9",
      "43:50@9"
    ]
  },
  "ra-tarqiq": {
    "sites": 5,
    "examples": [
      "10:87@7",
      "12:21@4",
      "12:99@9",
      "34:12@9",
      "43:50@9"
    ]
  },
  "hamzatayn-kalima": {
    "sites": 10,
    "examples": [
      "18:62@1",
      "19:78@0",
      "25:43@0",
      "26:205@0",
      "45:22@0",
      "53:32@0",
      "96:9@0",
      "96:11@0",
      "96:13@0",
      "107:1@0"
    ]
  },
  "ibdal-hamzah": {
    "sites": 4,
    "examples": [
      "33:4@11",
      "58:2@11",
      "65:4@0",
      "65:4@11"
    ]
  },
  "madd-muttasil": {
    "sites": 4,
    "examples": [
      "33:4@11",
      "58:2@11",
      "65:4@0",
      "65:4@11"
    ]
  },
  "tashil-hamzah": {
    "sites": 4,
    "examples": [
      "33:4@11",
      "58:2@11",
      "65:4@0",
      "65:4@11"
    ]
  }
};
it.skipIf(!existsSync(path))("audits options at every stop and recognized fresh article",async()=>{
const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync(path,'utf8'));
const corpus=loadRiwayahCorpus(rows),base={...WARSH_AZRAQ,maddBadal:6 as const,stricterTahrirat:false};
const finalAyahs=new Map<number,number>();for(const row of rows)finalAyahs.set(row.sura_no,row.aya_no);
const variants={...base,maddArid:4 as const,maddLinStop:4 as const,lamStop:'tarqiq' as const,raMisrStop:'tarqiq' as const,raQitrStop:'tafkhim' as const,allaiStop:'rawm-tashil-2' as const,araaytaStop:'ibdal-dani' as const,stopHaKinayah:'allow-all' as const};
const result:Record<string,{sites:number;examples:string[]}>={},failures:string[]=[],outsideWord:string[]=[];
let words=0,freshCandidates=0,failureCount=0;
function add(key:string,ref:string){const d=result[key]??={sites:0,examples:[]};d.sites++;if(d.examples.length<12)d.examples.push(ref);}
function map(a:readonly any[]){return new Map(a.map(x=>[`${x.rule}:${x.range[0]}:${x.range[1]}`,JSON.stringify(x)]));}
for(const row of rows){
 const text=corpus.get(row.sura_no,row.aya_no)!, ws=tokenize(text,{profile:'kfgqpc'}).words;
 const boundary=finalAyahs.get(row.sura_no)===row.aya_no?ws.at(-1):undefined;
 for(const w of ws){
  const ref=`${row.sura_no}:${row.aya_no}@${w.index}`;words++;
  if(words%100===0)await new Promise<void>(resolve=>setImmediate(resolve));
  try{
   const oldAnnotations=annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,stopAt:w.index}).annotations;
   for(const a of oldAnnotations)if(a.rule==='waqf-vowel'&&w.start<=a.range[0]&&a.range[0]<w.end)
    for(const option of a.wajh?.options??[])if(option!=='sukun')add(`available:${option}`,ref);
   const old=map(oldAnnotations);
   const next=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:variants,corpus,stopAt:w.index}).annotations);
   const changed=new Set<string>();
   for(const k of new Set([...old.keys(),...next.keys()]))if(old.get(k)!==next.get(k)){
    const [rule,start,end]=k.split(':');changed.add(rule!);
    const inWord=(Number(start)>=w.start&&Number(end)<=w.end)||
      (boundary!==undefined&&Number(start)>=boundary.start&&Number(end)<=boundary.end);
    if(!inWord&&outsideWord.length<10)outsideWord.push(`${ref} ${k}`);
   }
   for(const k of changed)add(k,ref);
  }catch(e){failureCount++;if(failures.length<10)failures.push(`${ref} ${String(e)}`);}
  if(w.letters[0]?.base===ALEF&&w.letters[1]?.base===LAM&&w.letters[1]?.vowel){
   freshCandidates++;
   const start=w.index===0?{startFresh:true as const}:{stopAt:w.index-1};
   try{
    const a=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,...start}).annotations);
    const b=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:{...base,startOnNaqlArticle:'lam'},corpus,...start}).annotations);
    const changed=new Set<string>();for(const k of new Set([...a.keys(),...b.keys()]))if(a.get(k)!==b.get(k)){
     const [rule,begin,end]=k.split(':');changed.add(rule!);
     const inWord=(Number(begin)>=w.start&&Number(end)<=w.end)||
       (boundary!==undefined&&Number(begin)>=boundary.start&&Number(end)<=boundary.end);
     if(!inWord&&outsideWord.length<10)outsideWord.push(`fresh ${ref} ${k}`);
    }
    for(const k of changed)add(`fresh:${k}`,ref);
   }catch(e){failureCount++;if(failures.length<10)failures.push(`fresh ${ref} ${String(e)}`);}
  }
 }
}
expect(failures).toEqual([]);expect(failureCount).toBe(0);expect(outsideWord).toEqual([]);
expect(words).toBe(77427);expect(freshCandidates).toBe(1314);expect(result).toEqual(expected);
// Two full readings at each word plus the fresh-start comparisons.
// Use the same single-worker budget as the verse options audit.
}, 1_800_000);
