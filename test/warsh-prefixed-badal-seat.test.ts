import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";
import { WAW,YEH } from "../src/chars.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { prefixedArticleNaql } from "../src/riwayat/warsh/prefixed-article-naql.js";
import { warshChoices } from "../src/riwayat/warsh/tahrirat.js";

it("places a separate wāw badal on the sounded vowel and rejects a mismatched source",()=>{
  // Synthetic spellings isolate the letter correspondence; they are not verses.
  const target=tokenize("لِلُاودَ",{profile:"kfgqpc"}),source=tokenize("لِلْأُودَ").words;
  const options={riwayah:WARSH_AZRAQ,alignedSourceWords:source},choices=warshChoices(WARSH_AZRAQ);
  const result=prefixedArticleNaql(target,options,choices,[]),waw=target.words[0]!.letters.find(l=>l.base===WAW)!;
  expect(result.find(a=>a.rule==="madd-badal")?.range).toEqual([waw.start,waw.end]);
  expect(prefixedArticleNaql(target,options,choices,result).some(a=>a.rule==="madd-badal")).toBe(false);
  const mismatch=tokenize("لِلِاودَ",{profile:"kfgqpc"});
  const wrongSource=tokenize("لِلْإِيدَ").words;
  expect(prefixedArticleNaql(mismatch,{...options,alignedSourceWords:wrongSource},choices,[]).some(a=>a.rule==="madd-badal")).toBe(false);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "counts the long yāʾ once after the contracted article's transferred hamzah",()=>{
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [s,a] of [[3,167],[3,193],[49,17]] as const){
      const initial=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ});
      const word=tokenize(initial.text,{profile:"kfgqpc"}).words.find(w=>tanwinSkeleton(w)==="للايمن")!;
      expect(word,`${s}:${a}`).toBeDefined();
      const ya=word.letters.find(l=>l.base===YEH)!;
      for(const options of [{},{stopAt:word.index},{mode:"both" as const}]){
        const v=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ,...options});
        const badals=v.annotations.filter(x=>x.rule==="madd-badal"&&x.range[0]>=word.start&&x.range[0]<word.end);
        expect(badals,`${s}:${a} ${JSON.stringify(options)}`).toHaveLength(1);
        expect(badals[0]?.range).toEqual([ya.start,ya.end]);
        expect(badals[0]?.counts).toBe(4);
        expect(v.annotations.some(x=>x.rule==="naql"&&x.range[0]>=word.start&&x.range[0]<word.end)).toBe(true);
      }
    }
    // In al-ākhirah the written alif represents the long vowel after naql;
    // the contracted-article badal still applies.
    const near=annotateVerse(17,21,{corpus,riwayah:WARSH_AZRAQ});
    expect(near.annotations.some(x=>x.rule==="madd-badal"&&x.derivation.includes("source form contains a long alif"))).toBe(true);
  });
