import { qalunIndependentWord } from "../src/riwayat/qalun/independent-words.js";
import { ALEF, HEH, TEH_MARBUTA } from "../src/chars.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { QALUN } from "../src/riwayah.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("independently recognized ordinary Qālūn words", () => {
  it("reads Hārūta, wa-Mārūta and wa-mā even when alignment is absent", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(2, 101)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const word of [21, 22, 23]) for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: verse.words.map(() => undefined), verseRef: { surah: 2, ayah: 101 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      expect(reading.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.word === word)).toBe(true);
    }
  });
  it("leaves an unrelated lookalike unresolved", () => {
    const text = "وَمِا", verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), {});
    expect(reading.items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("also reads independent bi-hā and inna when an alignment is missing", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [ayah, word] of [[131, 1], [139, 2], [164, 17], [258, 51]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: verse.words.map(() => undefined), verseRef: { surah: 2, ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      }
    }
  });
});

describe("unchanged Qālūn words across unequal verse alignments", () => {
  it("reads the same lexical forms at a stop and a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[15, 32, 2], [29, 39, 1], [33, 1, 0], [40, 24, 2], [40, 24, 3], [55, 49, 1], [55, 49, 2], [55, 65, 2]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.items.some((item) => "origin" in item && item.origin.word === word && ["consonant", "hamzah"].includes(item.kind))).toBe(true);
      }
    }
  });
});

describe("fully vocalized words without one-to-one source alignment", () => {
  it("reads mabsūṭatān and yaqūmān in all boundary contexts", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const { surah, ayah, word } of [{ surah: 5, ayah: 66, word: 12 }, { surah: 5, ayah: 109, word: 7 }]) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", vowel: "fatha", origin: expect.objectContaining({ word }) }));
      }
    }
  });
});

describe("unaligned fa-ākharān", () => {
  it("retains its hamzah and both long alifs in every boundary context", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const text = corpus.get(5, 109)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, 5, 109)!;
    for (const boundary of [{}, { stopAt: 6 }, { stopAt: 5 }]) {
      const input = readingInput(verse, boundariesFor(verse, boundary, "continue"));
      const reading = qalunReading(text, input, { alignedSourceWords: aligned, verseRef: { surah: 5, ayah: 109 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 6)).toBe(false);
      expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === 6 && item.state === "realized")).toBe(true);
      expect(reading.items.filter((item) => item.kind === "vowel" && item.origin.word === 6 && item.length === "long")).toHaveLength(2);
      const positions = input.filter((item) => item.kind === "position" && item.position.word === 6).map((item) => item.kind === "position" ? item.position : never());
      expect(qalunIndependentWord([{ ...positions[0]!, base: ALEF }, ...positions.slice(1)])).toBeUndefined();
    }
  });
});

function never(): never { throw new Error("Expected a reading position"); }

describe("unaligned kalimatu", () => {
  it("sounds tāʾ in connection and hāʾ at a stop on the Qālūn spelling", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const surah = 7, ayah = 136, word = 12, text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
    const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
    for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      const stop = "stopAt" in boundary && boundary.stopAt === word;
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: stop ? HEH : TEH_MARBUTA, origin: expect.objectContaining({ word }) }));
    }
  });
});
