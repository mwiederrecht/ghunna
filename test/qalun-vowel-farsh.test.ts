import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);
const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1);
  return [line.slice(0, b), line.slice(b + 1)] as const;
}));

describe("Qālūn's khutuwāt", () => {
  it("keeps the ṭāʾ sākin at every occurrence, including stops and fresh starts", () => {
    let found = 0;
    for (const [surah, ayah] of [[2, 167], [24, 21]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const word of verse.words.filter((w) => w.letters.some((p, i) => p.base === 0x062e && w.letters[i + 1]?.base === 0x0637 && w.letters[i + 2]?.base === 0x0648))) {
        found++;
        for (const boundary of [{}, { stopAt: word.index }, { stopAt: word.index - 1 }]) {
          const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
          expect(read.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0637, sakin: true,
            origin: expect.objectContaining({ word: word.index }) }));
          expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: word.index }), poemLines: [494] }));
        }
      }
    }
    expect(found).toBe(3);
  });
  it("uses sukūn in ukul and ḍammah in rubwa from lexical families", () => {
    for (const [surah, ayah, word, line, base, vowel] of [[2, 264, 16, 524, 0x0643, null], [6, 142, 10, 524, 0x0643, null],
      [13, 36, 9, 524, 0x0643, null], [2, 264, 12, 525, 0x0631, "damma"], [2, 247, 22, 518, 0x063a, "fatha"]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base, sourceVowel: vowel,
          origin: expect.objectContaining({ word }) }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [line] }));
      }
    }
  });
});

it("selects each family from the underlying stem even when given the other reading's vowel", () => {
  for (const [text, letter, expected, line] of [
    ["يَحْسَبُ",2,"kasra",538],["بُيُوتٌ",0,"kasra",503],["خُطُوَٰتِ",1,null,494],
    ["أُكُلٍ",1,null,524],["رَبْوَةٍ",0,"damma",525],["غُرْفَةً",0,"fatha",518],
    ["مُتُّمْ",0,"kasra",574],["أُذُنٌ",1,null,617]
  ] as const) {
    const verse = tokenize(text);
    const result = qalunReading(text,readingInput(verse,boundariesFor(verse,{},"continue")),{alignedSourceWords:verse.words});
    expect(result.farshReadings?.some(f=>f.poemLines.includes(line)),text).toBe(true);
    expect(result.items,text).toContainEqual(expect.objectContaining({kind:"consonant",origin:expect.objectContaining({letter}),sourceVowel:expected}));
  }
});
