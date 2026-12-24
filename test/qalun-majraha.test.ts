import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's mujrahā", () => {
  it("uses ḍammah on mīm and the open vowel without the Ḥafṣ-only imālah", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const text = corpus.get(11, 41)!, verse = tokenize(text, { profile: "kfgqpc" }), word = 5;
    for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
        { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 11, 41)!, verseRef: { surah: 11, ayah: 41 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(756))).toBe(true);
      const annotations = annotateVerse(11, 41, { corpus, riwayah: QALUN, ...boundary }).annotations;
      expect(annotations.some((entry) => entry.rule === "ra-tafkhim" && entry.range[0] >= verse.words[word]!.start && entry.range[0] < verse.words[word]!.end)).toBe(true);
      expect(annotations.some((entry) => entry.rule === "imala-kubra" && entry.range[0] >= verse.words[word]!.start && entry.range[0] < verse.words[word]!.end)).toBe(false);
    }
  });
});
