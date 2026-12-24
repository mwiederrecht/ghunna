import { describe, expect, it } from "vitest";
import { NOON } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("the linking vowel on lākin", () => {
  it("derives it from the following waṣl and suppresses it at a stop", () => {
    for (const text of ["لَٰكِنُ ٱنظُرْ", "وَلَٰكِنُ ٱخْرُجْ", "فَلَٰكِنُ ٱقْتُلُوا"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), undefined, QALUN);
        const sound = reading.items.find((item) => item.kind === "consonant" && item.base === NOON && item.origin.word === 0);
        expect(sound).toMatchObject({ kind: "consonant", originalSakin: true, sourceVowel: null });
        expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === 0 && item.origin.letter === verse.words[0]!.letters.length - 1 && item.vowel === "damma")).toBe(!("stopAt" in boundary));
      }
    }
    const text = "لَٰكِنَّ ٱنظُرْ", verse = tokenize(text);
    const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), undefined, QALUN);
    expect(reading.items.some((item) => item.kind === "consonant" && item.origin.word === 0 && item.base === NOON && item.originalSakin)).toBe(false);
  });
  it("resolves the actual junction in 7:143", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const text = corpus.get(7, 143)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const boundary of [{}, { stopAt: 14 }, { stopAt: 13 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
        { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 7, 143)!, verseRef: { surah: 7, ayah: 143 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 14)).toBe(false);
    }
  });
});
