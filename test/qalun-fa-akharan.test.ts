import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { WAW } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunIndependentWord } from "../src/riwayat/qalun/independent-words.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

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
      expect(qalunIndependentWord([{ ...positions[0]!, base: WAW }, ...positions.slice(1)])).toBeUndefined();
    }
  });
});

function never(): never { throw new Error("Expected a reading position"); }
