import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { loadRiwayahCorpus, type RiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it("accepts a KFGQPC corpus with a Kufan verse count", () => {
  const corpus: RiwayahCorpus = { size: 6236, get: (s, a) => s === 1 && a === 1 ? "كِتَابٌ حَكِيمٌ عَلِيمٌ" : undefined };
  const source = new Map([["1|1", "كِتَابٌ حَكِيمٌ عَلِيمٌ"]]);
  expect(alignedTanzilWords(corpus, source, 1, 1)?.filter(Boolean)).toHaveLength(3);
});

it("keeps alignments for distinct source maps separate", () => {
  const corpus: RiwayahCorpus = { size: 6214, get: (s, a) => s === 1 && a === 1 ? "كِتَابٌ حَكِيمٌ عَلِيمٌ" : undefined };
  const first = new Map([["1|1", "كِتَابٌ حَكِيمٌ عَلِيمٌ"]]);
  const second = new Map([["1|1", "كَتَابٌ حَكِيمٌ عَلِيمٌ"]]);
  const a = alignedTanzilWords(corpus, first, 1, 1)![0]!;
  const b = alignedTanzilWords(corpus, second, 1, 1)![0]!;
  expect(a.letters[0]!.vowel).not.toBe(b.letters[0]!.vowel);
});

it("accepts the KFGQPC sukūn glyph when aligning another edition", () => {
  const corpus: RiwayahCorpus = { size: 6236, get: (s, a) => s === 1 && a === 1 ? "يَكۡتُبُ حَكِيمٌ عَلِيمٌ" : undefined };
  const source = new Map([["1|1", "يَكْتُبُ حَكِيمٌ عَلِيمٌ"]]);
  expect(alignedTanzilWords(corpus, source, 1, 1)?.filter(Boolean)).toHaveLength(3);
});

it("anchors an exact word across bounded contiguous weak neighbors", () => {
  const corpus: RiwayahCorpus = { size: 6214, get: (s, a) => s === 1 && a === 1 ? "قوم بشر رحمان ملك كتابكم سماء فلك" : undefined };
  const source = new Map([["1|1", "قوم بشر رحمن ملك كتبكم سماء فلك"]]);
  const interrupted = new Map([["1|1", "قوم بشر رحمن ملك زائد كتبكم سماء فلك"]]);
  expect(alignedTanzilWords(corpus, source, 1, 1)?.[3]).toBeDefined();
  expect(alignedTanzilWords(corpus, interrupted, 1, 1)?.[3]).toBeUndefined();
});

it("anchors an exact word between bounded one-for-one lexical gaps", () => {
  const corpus: RiwayahCorpus = { size: 6214, get: (s, a) => s === 1 && a === 1 ? "قوم بشر يسال ان رحمان سماء فلك" : undefined };
  const source = new Map([["1|1", "قوم بشر نسال ان رحمن سماء فلك"]]);
  const inserted = new Map([["1|1", "قوم بشر نسال ان رحمن زائد سماء فلك"]]);
  expect(alignedTanzilWords(corpus,source,1,1)?.[3]).toBeDefined();
  expect(alignedTanzilWords(corpus,inserted,1,1)?.[3]).toBeUndefined();
});

it("anchors an exact start of stream before a bounded weak word",()=>{
  const corpus:RiwayahCorpus={size:6214,get:(s,a)=>s===1&&a===1?"يايها النبيء اتق الله":undefined};
  const source=new Map([["1|1","كتاب فلك بشر قوم يايها النبي اتق الله"]]);
  const inserted=new Map([["1|1","كتاب فلك بشر قوم يايها النبي زائد اتق الله"]]);
  expect(alignedTanzilWords(corpus,source,1,1)?.[0]).toBeDefined();
  expect(alignedTanzilWords(corpus,inserted,1,1)?.[0]).toBeUndefined();
});

const editions = [
  "vendor/riwayat/kfgqpc/warsh/warshData_v10.json",
  "vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json",
  "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json",
  "vendor/riwayat/kfgqpc/doori/DooriData_v09.json",
  "vendor/riwayat/kfgqpc/soosi/SoosiData09.json",
];
it.skipIf(!editions.every(existsSync))("accepts each supplied edition without reusing source words", () => {
  const source = new Map<string,string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")) {
    const [s,a,text] = line.split("|"); if(s && a && text) source.set(`${s}|${a}`,text);
  }
  for (const path of editions) {
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
    for(let surah=1;surah<=114;surah++) {
      const words=alignedTanzilWords(corpus,source,surah,1);
      expect(words,`${path} ${surah}`).toBeDefined();
      expect(words!.some(Boolean),`${path} ${surah}`).toBe(true);
      const seen=new Set<object>();
      for(let ayah=1;corpus.get(surah,ayah)!==undefined;ayah++) {
        for(const word of alignedTanzilWords(corpus,source,surah,ayah)??[]) {
          if(!word)continue;
          if(seen.has(word))throw new Error(`Duplicate source word in ${path} ${surah}:${ayah}`);
          seen.add(word);
        }
      }
    }
  }
}, 60_000);
