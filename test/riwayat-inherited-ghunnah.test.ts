import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { annotateQalunPartial } from "../src/riwayat/qalun/engine.js";

describe("ghunnah inherited from the previous verse's merger", () => {
  it("does not label the target mīm again, including when started afresh", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const ayah of [104, 243, 260]) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const alignedSourceWords = alignedTanzilWords(corpus, source, 2, ayah)!;
      const alignedPrecedingWords = alignedTanzilWords(corpus, source, 2, ayah - 1)!;
      for (const startFresh of [false, true]) {
        const annotations = annotateQalunPartial(verse, { verseRef: { surah: 2, ayah }, alignedSourceWords, alignedPrecedingWords,
          precedingText: corpus.get(2, ayah - 1)!, startFresh });
        expect(annotations.some((a) => a.rule === "ghunnah-mushaddadah" && a.range[0] === verse.words[0]!.letters[0]!.start), `2:${ayah}`).toBe(false);
      }
    }
    expect(annotateShared(tokenize("إِنَّ رَبَّكَ"))).toContainEqual(expect.objectContaining({ rule: "ghunnah-mushaddadah" }));
  });
});
