import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

// Whole-corpus regression counts, with the expected affected rule families.
// For sites inside a verse, stopAt and fresh-start tests exercise those words;
// this sweep covers connection and verse-final stops. Source-specific exact
// option sets are checked in the individual source and combination tests.
// A zero here may mean the requested value is already the baseline or that
// the relevant site requires an internal stop; it does not imply no reading.
// The two interrogative first alifs are no longer ordinary badal sites
// (al-Budūr, Yūnus; Ghayth pp. 293–294). The fixed six-count base rejects
// alanBadal=three-lengths with a short first alif at both sites. The second
// naql for kitābiyah is its sourced projection to 69:19 (al-Wāfī on 234).
const cases: { key: string; value: string | number; mode: "continue" | "stop"; verses: number; ranges: number; rules: Record<string, number>; errors: number; refs?: string[] }[] = [
  {"key": "maddBadal","value": 2,"mode": "continue","verses": 1437,"ranges": 1777,"rules": {"madd-badal": 1775,"hamzatayn-kalimatayn": 2},"errors": 0},
  // The short first āl-āna vowel fixes its second vowel at two in both
  // settings (Ghayth pp. 293–294); only 10:51 retains another changed badal.
  {"key": "maddBadal","value": 4,"mode": "continue","verses": 1436,"ranges": 1780,"rules": {"madd-badal": 1773,"madd-lin-mahmuz": 5,"hamzatayn-kalimatayn": 2},"errors": 0},
  {"key": "maddLinMahmuz","value": 6,"mode": "continue","verses": 277,"ranges": 297,"rules": {"madd-lin-mahmuz": 297},"errors": 0},
  {"key": "dhawatAlYa","value": "fath","mode": "continue","verses": 949,"ranges": 1109,"rules": {"dhawat-al-ya": 1102,"taqlil": 1,"ra-tarqiq": 1,"fath-ra": 1,"ra-tafkhim": 1,"lam-tarqiq": 5,"lam-taghliz": 5},"errors": 0},
  {"key": "noonQalam","value": "izhar","mode": "continue","verses": 1,"ranges": 2,"rules": {"madd-lazim-harfi-muthaqqal": 1,"idgham-bighunnah": 1,"madd-lazim-harfi-mukhaffaf": 1,"izhar-mutlaq": 1},"errors": 0,"refs": ["68:1"]},
  {"key": "nakhluqkum","value": "partial","mode": "continue","verses": 1,"ranges": 2,"rules": {"idgham-riwayah": 1,"tafkhim-istila": 1},"errors": 0,"refs": ["77:20"]},
  {"key": "doubleHamzaFath","value": "tashil","mode": "continue","verses": 21,"ranges": 40,"rules": {"hamzatayn-kalima": 21,"madd-lazim-kalimi-mukhaffaf": 18,"ibdal-hamzah": 19,"tashil-hamzah": 19,"madd-lazim-kalimi-muthaqqal": 1},"errors": 0},
  {"key": "doubleHamzaWords","value": "ibdal","mode": "continue","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "doubleHamzaWords","value": "tashil","mode": "continue","verses": 45,"ranges": 90,"rules": {"hamzatayn-kalimatayn": 45,"madd-lazim-kalimi-mukhaffaf": 25,"madd-lazim-kalimi-muthaqqal": 8,"madd-tabii": 12},"errors": 0},
  {"key": "haulaiIn","value": "ibdal-ya","mode": "continue","verses": 1,"ranges": 2,"rules": {"hamzatayn-kalimatayn": 1,"madd-lazim-kalimi-mukhaffaf": 1},"errors": 0,"refs": ["2:30"]},
  {"key": "bighaiIn","value": "ibdal-ya","mode": "continue","verses": 1,"ranges": 2,"rules": {"hamzatayn-kalimatayn": 1,"madd-lazim-kalimi-mukhaffaf": 1},"errors": 0,"refs": ["24:33"]},
  {"key": "bighaiIn","value": "ibdal-2","mode": "continue","verses": 1,"ranges": 3,"rules": {"hamzatayn-kalimatayn": 1,"madd-lazim-kalimi-mukhaffaf": 1,"madd-tabii": 1},"errors": 0,"refs": ["24:33"]},
  {"key": "bighaiIn","value": "ibdal-6","mode": "continue","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "sameHamzaMovingSakin","value": 2,"mode": "continue","verses": 3,"ranges": 9,"rules": {"hamzatayn-kalimatayn": 3,"madd-lazim-kalimi-mukhaffaf": 3,"madd-tabii": 3},"errors": 0,"refs": ["24:33","33:32","33:50"]},
  {"key": "differentHamzaDammKasr","value": "ibdal","mode": "continue","verses": 28,"ranges": 28,"rules": {"hamzatayn-kalimatayn": 28},"errors": 0},
  {"key": "jaaAlHamza","value": "tashil","mode": "continue","verses": 2,"ranges": 4,"rules": {"hamzatayn-kalimatayn": 2,"madd-tabii": 2,"madd-badal": 2},"errors": 0,"refs": ["15:61","54:41"]},
  {"key": "jaaAlHamza","value": "ibdal-6","mode": "continue","verses": 2,"ranges": 4,"rules": {"hamzatayn-kalimatayn": 2,"madd-tabii": 2},"errors": 0,"refs": ["15:61","54:41"]},
  {"key": "allaiWasl","value": 2,"mode": "continue","verses": 3,"ranges": 4,"rules": {"tashil-hamzah": 4,"madd-muttasil": 4},"errors": 0,"refs": ["33:4","58:2","65:4"]},
  {"key": "araayta","value": "tashil","mode": "continue","verses": 34,"ranges": 68,"rules": {"hamzatayn-kalima": 34,"madd-lazim-kalimi-mukhaffaf": 34},"errors": 0},
  {"key": "haantum","value": "tashil","mode": "continue","verses": 4,"ranges": 8,"rules": {"hamzatayn-kalima": 4,"madd-lazim-kalimi-mukhaffaf": 4},"errors": 0,"refs": ["3:65","3:119","4:108","47:39"]},
  // At both āl-āna sites, Ghayth pp. 293–294 permits the six-count
  // second vowel with tashīl or a long first vowel, but not a short one.
  // The second annotation's options therefore change as well.
  {"key": "interrogativeWasl","value": "tashil","mode": "continue","verses": 6,"ranges": 12,"rules": {"hamzatayn-kalima": 6,"madd-lazim-kalimi-muthaqqal": 4,"madd-badal": 2},"errors": 0},
  {"key": "alanIbdalLength","value": 6,"mode": "continue","verses": 2,"ranges": 4,"rules": {"hamzatayn-kalima": 2,"madd-badal": 2},"errors": 0,"refs": ["10:51","10:91"]},
  {"key": "alanIbdalLength","value": 4,"mode": "continue","verses": 2,"ranges": 2,"rules": {"hamzatayn-kalima": 2},"errors": 0,"refs": ["10:51","10:91"]},
  {"key": "alanBadal","value": "three-lengths","mode": "continue","verses": 0,"ranges": 0,"rules": {},"errors": 2,"refs": []},
  {"key": "ulaBadal","value": "three-lengths","mode": "continue","verses": 1,"ranges": 1,"rules": {"madd-badal": 1},"errors": 0,"refs": ["53:49"]},
  {"key": "fawatihAyn","value": 4,"mode": "continue","verses": 2,"ranges": 2,"rules": {"madd-lazim-harfi-mukhaffaf": 2},"errors": 0,"refs": ["19:1","42:1"]},
  {"key": "openingMimNaql","value": 2,"mode": "continue","verses": 1,"ranges": 1,"rules": {"madd-lazim-harfi-mukhaffaf": 1,"madd-tabii": 1},"errors": 0,"refs": ["29:1"]},
  {"key": "jarJabbar","value": "fath","mode": "continue","verses": 3,"ranges": 4,"rules": {"taqlil": 4,"fath-ra": 4},"errors": 0,"refs": ["4:36","5:24","26:130"]},
  {"key": "arakahum","value": "fath","mode": "continue","verses": 1,"ranges": 2,"rules": {"taqlil": 1,"ra-tarqiq": 1,"fath-ra": 1,"ra-tafkhim": 1},"errors": 0,"refs": ["8:44"]},
  {"key": "lamAlifSeparated","value": "tarqiq","mode": "continue","verses": 5,"ranges": 5,"rules": {"lam-taghliz": 5,"lam-tarqiq": 5},"errors": 0,"refs": ["2:231","4:127","20:85","21:44","57:15"]},
  {"key": "mahyaya","value": "fath","mode": "continue","verses": 1,"ranges": 2,"rules": {"madd-lazim-kalimi-mukhaffaf": 1,"ya-idafah": 1,"madd-tabii": 1},"errors": 0,"refs": ["6:164"]},
  {"key": "kitabiyahHa","value": "naql","mode": "continue","verses": 4,"ranges": 4,"rules": {"izhar-riwayah": 1,"naql": 2,"silent": 1,"sakt": 1,"idgham-mithlayn": 2},"errors": 0,"refs": ["69:18","69:19","69:28","69:29"]},
  {"key": "maliyahHa","value": "idgham","mode": "continue","verses": 4,"ranges": 4,"rules": {"izhar-riwayah": 1,"naql": 2,"silent": 1,"sakt": 1,"idgham-mithlayn": 2},"errors": 0,"refs": ["69:18","69:19","69:28","69:29"]},
  {"key": "raTanwinFath","value": "tarqiq","mode": "continue","verses": 17,"ranges": 17,"rules": {"ra-tafkhim": 17,"ra-tarqiq": 17},"errors": 0},
  {"key": "raHayran","value": "tarqiq","mode": "continue","verses": 1,"ranges": 1,"rules": {"ra-tafkhim": 1,"ra-tarqiq": 1},"errors": 0,"refs": ["6:71"]},
  {"key": "raFirq","value": "tafkhim","mode": "continue","verses": 1,"ranges": 1,"rules": {"ra-tarqiq": 1,"ra-tafkhim": 1},"errors": 0,"refs": ["26:63"]},
  {"key": "taamanna","value": "ikhtilas","mode": "continue","verses": 1,"ranges": 1,"rules": {"taamanna": 1},"errors": 0,"refs": ["12:11"]},
  {"key": "maddArid","value": 2,"mode": "stop","verses": 4538,"ranges": 4538,"rules": {"madd-arid-lissukun": 4538},"errors": 0},
  {"key": "maddArid","value": 4,"mode": "stop","verses": 4538,"ranges": 4538,"rules": {"madd-arid-lissukun": 4538},"errors": 0},
  {"key": "maddLinStop","value": "qasr","mode": "stop","verses": 8,"ranges": 8,"rules": {"madd-lin": 8},"errors": 0},
  {"key": "maddLinStop","value": 4,"mode": "stop","verses": 8,"ranges": 8,"rules": {"madd-lin": 8},"errors": 0},
  {"key": "lamStop","value": "tarqiq","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "raMisrStop","value": "tarqiq","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "raQitrStop","value": "tafkhim","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "allaiStop","value": "rawm-tashil-2","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "allaiStop","value": "rawm-tashil-6","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  {"key": "araaytaStop","value": "ibdal-dani","mode": "stop","verses": 0,"ranges": 0,"rules": {},"errors": 0},
  // The 17 added final hāʾs and the 25 newly available ishmām sites are
  // enumerated with their vowel classes in warsh-stop-inventory.md (372–375).
  {"key": "stopHaKinayah","value": "allow-all","mode": "stop","verses": 18,"ranges": 18,"rules": {"waqf-vowel": 18},"errors": 0,"refs": ["69:24","69:30","69:31","69:32","70:11","70:12","70:13","70:14","80:24","80:34","80:35","80:36","80:37","84:6","84:7","84:10","101:5","101:7"]},
  {"key": "stopVowel","value": "rawm","mode": "stop","verses": 1923,"ranges": 5389,"rules": {"madd-arid-lissukun": 1729,"waqf-vowel": 1923,"madd-tabii": 1721,"rawm": 1923,"ra-tarqiq": 340,"qalqalah-kubra": 385,"ra-tafkhim": 149,"madd-badal": 8,"madd-lin": 8},"errors": 4291},
  {"key": "stopVowel","value": "ishmam","mode": "stop","verses": 911,"ranges": 911,"rules": {"waqf-vowel": 911,"ishmam": 911},"errors": 5303},
];
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
function keyed(annotations: readonly Annotation[]): Map<string, Annotation> {
  return new Map(annotations.map(a => [`${a.rule}:${a.range[0]}:${a.range[1]}`, a]));
}
it.skipIf(!existsSync(path))("audits selectable Warsh options across connection and final stops", async () => {
  const rows: {sura_no:number;aya_no:number}[] = JSON.parse(readFileSync(path,"utf8"));
  const corpus=loadRiwayahCorpus(rows);
  const base={...WARSH_AZRAQ,maddBadal:6 as const,stricterTahrirat:false};
  const found=cases.map(()=>({verses:0,ranges:0,rules:{} as Record<string,number>,errors:0,refs:[] as string[]}));
  const invalidOptions:string[]=[];
  const defaultTotals={continue:0,stop:0,both:0};
  for(const [rowIndex,row] of rows.entries()){
    const ref=`${row.sura_no}:${row.aya_no}`;
    for(const mode of ['continue','stop','both'] as const)
      defaultTotals[mode]+=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations.length;
    const before={continue:keyed(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,mode:"continue"}).annotations),
      stop:keyed(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,mode:"stop"}).annotations)};
    for(const [i,spec] of cases.entries()){
      const actual=found[i]!;
      let after:Map<string,Annotation>;
      try {after=keyed(annotateVerse(row.sura_no,row.aya_no,{riwayah:{...base,[spec.key]:spec.value},corpus,mode:spec.mode}).annotations);}
      catch {actual.errors++;continue;}
      const original=before[spec.mode];const ranges=new Set<string>();let changed=false;
      for(const key of new Set([...original.keys(),...after.keys()])){
        const a=original.get(key),b=after.get(key);
        if(JSON.stringify(a)===JSON.stringify(b))continue;
        changed=true;const ann=b??a!;ranges.add(ann.range.join(":"));actual.rules[ann.rule]=(actual.rules[ann.rule]??0)+1;
        if(b?.wajh&&!b.wajh.options.includes(b.wajh.selected)&&invalidOptions.length<20)
          invalidOptions.push(`${spec.key}=${spec.value} ${ref} ${key}: ${b.wajh.selected}`);
      }
      if(changed){actual.verses++;actual.ranges+=ranges.size;if(actual.refs.length<5||spec.key==="stopHaKinayah")actual.refs.push(ref);}
    }
    if(rowIndex%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
  }
  expect(invalidOptions).toEqual([]);
  // The joined-consonant rules and omitted long vowels add labels at source-
  // identified junctions (al-Shāṭibiyyah 168, 209–212, 226, 233, 281–290,
  // 495); opening letters and divine-name lām use 177, 363–364, 1158 and
  // Tuḥfah 24–28. Farsh and spelling corrections are separately checked
  // against 460, 704–705 and al-Nashr I:452–457. The interrogative alifs no longer acquire an
  // extra ordinary badal label (al-Budūr, Yūnus; Ghayth pp. 293–294).
  // The other changed totals: a partial nakhluqkum keeps the weight of its
  // qāf (139–140); softened interrogatives have no length (193) and the
  // replaced ones precede a doubled letter; idghām of māliyah halaka also
  // appears at the start of 69:29 (234, 276).
  // Soft assertions report every mismatch without changing pass/fail.
  // The merged stop package and the source-backed natural, naql and silent
  // classes account for these totals. The natural alifs follow al-Wāfī on
  // 168–170; the 568 dropped maqṣūrah alifs follow 335–336, and aw-amina
  // follows 226 and 692. The comparison covers all verses and three modes.
  // 872–873 removes both projections of the spurious Ṭuwā merger
  // at 20:11 → 12. Only the incoming projection was present in stop.
  // At 79:16, silent replaces hamzat-wasl one for one (335–336).
  // 87:1,11 and 92:15,17 each restore one inclined alif of two counts
  // at a stop (168–170, 307, 315, 335–336), also present in both.
  // 1155: 2,636 elevated letters with sukūn or tanwīn are labelled too.
  // 314: usārā (2:84) and asrā (8:68, 17:1) keep one inclination label.
  // 111–112, 158–159, 335–336, 411: a stop silences 41 linking letters at
  // verse ends, three of them also in continue before the next sūrah, and
  // the yāʾ of akhī drops at 20:29 in connection. Sudan (75:35) regains its
  // inclined alif at the stop (296, 337–338).
  // The root lām of wa-lʿanhum (33:68) and wa-lghaw (41:25) loses the article's label.
  // 370–372: fānin (55:24) and ānin (55:43) list the ways of stopping.
  // 290: one iqlāb label, not two, at four verse ends in connection.
  expect.soft(defaultTotals).toEqual({continue:153437-2+2636-3+3+1-2-4,stop:154549-1+4+2636-3+41+1-2+2,both:161391-2+4+2636-3+41+1+1-2-4+2});
  for(const [i,spec] of cases.entries()){
    const actual=found[i]!;const label=`${spec.key}=${spec.value} (${spec.mode})`;
    expect.soft(actual.verses,label).toBe(spec.verses);expect.soft(actual.ranges,label).toBe(spec.ranges);
    expect.soft(actual.errors,label).toBe(spec.errors);expect.soft(actual.rules,label).toEqual(spec.rules);
    if(spec.refs)expect.soft(actual.refs,label).toEqual(spec.refs);
  }
// This single aggregate checks all 50 variants for every verse, plus
// the default performances. Allow for single-worker runs on a busy Mac.
}, 1_800_000);
