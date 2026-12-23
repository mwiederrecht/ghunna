import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords, alignmentTargetText } from "../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
import { compareHafsSources } from "../tools/riwayat/alignment-ledger.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { normalizeHafsEvidenceText } from "../tools/riwayat/independent-ibdal.js";

// Warsh reference followed by Kufan reference. Each newly recovered exact
// word is checked against the same position and adjacent words in the
// independent KFGQPC Ḥafṣ edition, not against Warsh's verse numbering.
const recovered = [
  ["2:101:23", "2:102:23"], ["2:120:6", "2:121:6"], ["2:131:1", "2:132:1"],
  ["2:139:2", "2:140:2"], ["2:258:51", "2:259:51"], ["3:80:5", "3:81:5"],
  ["4:145:12", "4:146:12"], ["4:145:14", "4:146:14"], ["27:25:12", "27:25:12"],
  ["2:219:5", "2:221:5"], ["2:219:17", "2:221:17"], ["2:282:14", "2:283:14"],
  ["4:161:17", "4:162:17"], ["4:161:22", "4:162:22"], ["5:83:3", "5:81:3"],
  ["5:91:0", "5:89:0"], ["6:100:42", "6:99:42"], ["6:125:6", "6:124:6"],
  ["8:2:0", "8:2:0"], ["8:66:0", "8:65:0"], ["8:66:2", "8:65:2"],
  ["9:44:2", "9:44:2"], ["9:61:12", "9:61:12"], ["16:79:16", "16:79:16"],
  ["19:30:0", "19:31:0"], ["20:62:5", "20:63:5"], ["22:13:7", "22:13:7"],
  ["24:57:6", "24:59:6"], ["27:88:13", "27:86:13"], ["29:23:18", "29:24:18"],
  ["29:39:1", "29:39:1"], ["30:36:13", "30:37:13"], ["33:36:3", "33:36:3"],
  ["39:49:13", "39:52:13"], ["40:63:0", "40:63:0"], ["45:15:2", "45:16:2"],
  ["47:37:7", "47:36:7"], ["48:25:15", "48:25:15"], ["49:9:2", "49:9:2"],
  ["60:12:0", "60:12:0"],
] as const;
const warshPath="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const hafsPath="vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";

it.skipIf(!existsSync(warshPath)||!existsSync(hafsPath))(
  "corroborates recovered exact words at their Kufan positions in KFGQPC Ḥafṣ",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
    const tanzil=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")) {
      const [s,a,t]=line.split("|");if(s&&a&&t)tanzil.set(`${s}|${a}`,t);
    }
    const hafs=new Map<string,string>();
    for(const row of JSON.parse(readFileSync(hafsPath,"utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
      hafs.set(`${row.sora}:${row.aya_no}`,row.aya_text.replace(/\s+[٠-٩]+$/u,""));
    for(const [targetRef,hafsRef] of recovered) {
      const [s,a,i]=targetRef.split(":").map(Number) as [number,number,number];
      const [hs,ha,hi]=hafsRef.split(":").map(Number) as [number,number,number];
      const original=tokenize(tanzil.get(`${hs}|${ha}`)!).words;
      const independent=tokenize(alignmentTargetText(hafs.get(`${hs}:${ha}`)!),{profile:"kfgqpc"}).words;
      expect(independent.length,hafsRef).toBe(original.length);
      expect(alignedTanzilWords(corpus,tanzil,s,a)?.[i],targetRef).toEqual(original[hi]);
      for(let j=Math.max(0,hi-1);j<=Math.min(original.length-1,hi+1);j++) {
        const nextIsBa=original[j+1]?.letters[0]?.base===0x628&&independent[j+1]?.letters[0]?.base===0x628;
        expect(compareHafsSources(original[j]!,independent[j]!,nextIsBa),`${targetRef}:${j}`).not.toBe("different");
      }
    }
  });

it.skipIf(!existsSync(warshPath)||!existsSync(hafsPath))(
  "aligns words beside a cited farsh difference or at the end of a sūrah",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
    const tanzil=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
    }
    const hafs=new Map<string,string>();
    for(const row of JSON.parse(readFileSync(hafsPath,"utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
      hafs.set(`${row.sora}:${row.aya_no}`,row.aya_text.replace(/\s+[٠-٩]+$/u,""));
    // 10:5:19 has the named person difference (742); 37:17 has the
    // separately written conjunction (995–996). The other two words end
    // their sūrahs, so two preceding source words replace a right anchor.
    for(const [surah,ayah,index] of [[10,5,20],[12,111,22],[37,16,6],[77,50,3]] as const){
      const source=tokenize(tanzil.get(`${surah}|${ayah}`)!).words;
      const independent=tokenize(normalizeHafsEvidenceText(hafs.get(`${surah}:${ayah}`)!),{profile:"kfgqpc"}).words;
      expect(source.length).toBe(independent.length);
      for(let j=Math.max(0,index-2);j<=Math.min(source.length-1,index+1);j++){
        const nextIsBa=source[j+1]?.letters[0]?.base===0x628&&independent[j+1]?.letters[0]?.base===0x628;
        expect(compareHafsSources(source[j]!,independent[j]!,nextIsBa),`${surah}:${ayah}:${j}`).not.toBe("different");
      }
      expect(alignedTanzilWords(corpus,tanzil,surah,ayah,NAFI_ALIGNMENT_POLICY)?.[index],`${surah}:${ayah}:${index}`).toEqual(source[index]);
    }
  });

it.skipIf(!existsSync(warshPath)||!existsSync(hafsPath))(
  "corroborates exact opening words despite the source basmalah prefix",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
    const tanzil=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
    }
    const hafs=new Map<string,string>();
    for(const row of JSON.parse(readFileSync(hafsPath,"utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
      hafs.set(`${row.sora}:${row.aya_no}`,row.aya_text.replace(/\s+[٠-٩]+$/u,""));
    const prefix=tokenize(tanzil.get("1|1")!).words.map(tanwinSkeleton);
    for(const surah of [33,65,66]){
      const original=tokenize(tanzil.get(`${surah}|1`)!).words;
      const independent=tokenize(alignmentTargetText(hafs.get(`${surah}:1`)! ),{profile:"kfgqpc"}).words;
      expect(original.slice(0,prefix.length).map(tanwinSkeleton)).toEqual(prefix);
      expect(original.length).toBe(independent.length+prefix.length);
      expect(alignedTanzilWords(corpus,tanzil,surah,1)?.[0],`${surah}:1:0`).toEqual(original[prefix.length]);
      for(let i=0;i<3;i++)
        expect(compareHafsSources(original[prefix.length+i]!,independent[i]!,false),`${surah}:1:${i}`).not.toBe("different");
    }
  });

it.skipIf(!existsSync(warshPath)||!existsSync(hafsPath))(
  "aligns adjacent orthographic changes at independently confirmed positions",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
    const tanzil=new Map<string,string>();
    for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
      const [s,a,text]=line.split("|");if(s&&a&&text)tanzil.set(`${s}|${a}`,text);
    }
    const hafs=new Map<string,string>();
    for(const row of JSON.parse(readFileSync(hafsPath,"utf8")) as Array<{sora:number;aya_no:number;aya_text:string}>)
      hafs.set(`${row.sora}:${row.aya_no}`,row.aya_text.replace(/\s+[٠-٩]+$/u,""));
    // The spellings differ, while both independent Ḥafṣ neighbors and the
    // zero-based position agree with the Tanzil source in each case.
    for(const [surah,ayah,sourceAyah,indices] of [
      [2,101,102,[21,22]], [24,12,12,[4,5]], [55,49,50,[1,2]],
    ] as const){
      const source=tokenize(tanzil.get(`${surah}|${sourceAyah}`)!).words;
      const independent=tokenize(alignmentTargetText(hafs.get(`${surah}:${sourceAyah}`)!),{profile:"kfgqpc"}).words;
      expect(source.length).toBe(independent.length);
      for(const index of indices){
        for(const j of [index-1,index,index+1].filter(j=>j>=0&&j<source.length))
          expect(compareHafsSources(source[j]!,independent[j]!,false),`${surah}:${sourceAyah}:${j}`).not.toBe("different");
        if(index===source.length-1){
          const next=tokenize(tanzil.get(`${surah}|${sourceAyah+1}`)!).words[0]!;
          const independentNext=tokenize(alignmentTargetText(hafs.get(`${surah}:${sourceAyah+1}`)!),{profile:"kfgqpc"}).words[0]!;
          expect(compareHafsSources(next,independentNext,false),`${surah}:${sourceAyah+1}:0`).not.toBe("different");
        }
        expect(alignedTanzilWords(corpus,tanzil,surah,ayah,NAFI_ALIGNMENT_POLICY)?.[index],`${surah}:${ayah}:${index}`).toEqual(source[index]);
      }
    }
  });

it.skipIf(!existsSync(warshPath))("withholds source vowels for named differences in verb and initial forms",()=>{
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(warshPath,"utf8")));
  const source=new Map<string,string>();
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")){
    const [s,a,t]=line.split("|");if(s&&a&&t)source.set(`${s}|${a}`,t);
  }
  // Shāṭibiyyah 486; al-Wāfī distinguishes the two verb forms.
  expect(alignedTanzilWords(corpus,source,2,131)?.[0]).toBeUndefined();
  // Lines 719 and 999–1000: Nāfiʿ reads these forms differently from Ḥafṣ.
  expect(alignedTanzilWords(corpus,source,8,43)?.[7]).toBeUndefined();
  expect(alignedTanzilWords(corpus,source,37,130)?.[2]).toBeUndefined();
  // The first two target words are one source word; a whole source word
  // must not be supplied as the original of only the second target word.
  expect(alignedTanzilWords(corpus,source,37,17)?.[1]).toBeUndefined();
  // Lines 220 and 1114: the source hamzah has a disputed origin and the
  // readings differ, so it must not be borrowed as the target's original.
  expect(alignedTanzilWords(corpus,source,104,8)?.[2]).toBeDefined();
  expect(alignedTanzilWords(corpus,source,104,8,NAFI_ALIGNMENT_POLICY)?.[2]).toBeUndefined();
  expect(alignedTanzilWords(corpus,source,104,8)?.[2]).toBeDefined();
  // The adjacent-word recovery does not treat the named farsh differences
  // at Shāṭibiyyah 458–459, 553 and 1071 as identical Ḥafṣ forms.
  for(const [surah,ayah,index] of [[9,61,3],[21,88,0],[33,53,30],[39,66,7],[61,14,4],[61,14,5]])
    expect(alignedTanzilWords(corpus,source,surah!,ayah!,NAFI_ALIGNMENT_POLICY)?.[index!],`${surah}:${ayah}:${index}`).toBeUndefined();
});
