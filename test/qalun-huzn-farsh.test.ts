import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Nāfiʿ's yuḥzinu family", () => {
  it("derives the two vowels independently and excludes al-Anbiyāʾ and intransitive yaḥzanu (578)", () => {
    for (const [text, changed] of [["يَحْزُنْكَ", true], ["يَحْزُنُهُمُ", false], ["يَحْزَنُ", false]] as const) {
      const verse = tokenize(text);
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { alignedSourceWords: verse.words });
      expect(reading.items.some(i=>i.kind==="unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({kind:"consonant",base:0x064a,sourceVowel:changed?"damma":"fatha"}));
      expect(reading.items).toContainEqual(expect.objectContaining({kind:"consonant",base:0x0632,
        sourceVowel:changed?"kasra":verse.words[0]!.letters[2]!.vowel}));
    }
  });

  it("uses the sourced vowel pair including both prefixed and unprefixed forms through stop and start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[3, 176, 1], [5, 43, 3], [6, 34, 3], [58, 10, 4]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, sourceVowel: "damma", origin: expect.objectContaining({ word }) }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0632, sourceVowel: "kasra", origin: expect.objectContaining({ word }) }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [578] }));
      }
    }
  });
});
