import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's ʿahdī before the article", () => {
  it("opens the possessive yāʾ in connection and retains long ī at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), text = corpus.get(2, 123)!, verse = tokenize(text, { profile: "kfgqpc" });
    const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const aligned = alignedTanzilWords(corpus, source, 2, 123)!;
    for (const boundary of [{}, { stopAt: 16 }, { stopAt: 17 }]) {
      const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
        { alignedSourceWords: aligned, verseRef: { surah: 2, ayah: 123 } });
      for (const word of [2, 17]) expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      if (boundary.stopAt === 17) expect(read.items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", vowel: "kasra", origin: expect.objectContaining({ word: 17 }) }));
      else expect(read.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", poemLines: [407, 408, 409, 410], origin: expect.objectContaining({ word: 17 }) }));
    }
    const nearAlignment = [...aligned];
    nearAlignment[18] = aligned[16];
    const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
      { alignedSourceWords: nearAlignment, verseRef: { surah: 2, ayah: 123 } });
    expect(near.lexicalChoices?.some((choice) => choice.origin.word === 17) ?? false).toBe(false);
  });
  it("opens sourced yāʾs in anṣārī, baʿdī and mamātī at their contexts", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, lines] of [[3, 51, 7, [400]], [7, 150, 11, [390, 391]], [6, 164, 5, [413, 419]],
      [7, 156, 12, [405, 406]], [11, 34, 2, [400]], [11, 51, 10, [393, 399]],
      [12, 59, 11, [405, 406]], [15, 49, 1, [390, 391]], [20, 13, 0, [390, 391]], [26, 52, 5, [400]], [71, 6, 2, [400]],
      [20, 13, 10, [400]], [20, 39, 2, [400]], [20, 41, 1, [411, 412]], [20, 41, 9, [411, 412]],
      [25, 30, 4, [411, 412]], [61, 6, 21, [411, 412]]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, word ? { stopAt: word - 1 } : { startFresh: true }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        if (boundary.stopAt === word) expect(read.items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", vowel: "kasra", origin: expect.objectContaining({ word }) }));
        else expect(read.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", poemLines: [...lines], origin: expect.objectContaining({ word }) }));
      }
    }
  });
});
