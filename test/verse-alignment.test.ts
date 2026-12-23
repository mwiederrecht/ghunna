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
