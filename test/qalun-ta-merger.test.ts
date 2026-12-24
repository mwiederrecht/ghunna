import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_MERGER_PAIRS } from "../src/riwayat/qalun/mergers.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";

describe("Qālūn's ṭāʾ before tāʾ", () => {
  it("recovers the merger partners without depending on the printed shaddah", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[5, 30, 1], [12, 80, 20], [27, 22, 4]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const raw = readingInput(verse, boundariesFor(verse, boundary, "continue"));
        for (const input of [raw, raw.map((item) => item.kind === "position" && item.position.word === word && item.position.base === 0x062a ?
          { ...item, position: { ...item.position, shadda: false } } : item)]) {
          const reading = qalunReading(text, input, { alignedSourceWords: aligned, verseRef: { surah, ayah } });
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
          const merged = withMergerPartners(reading, QALUN_MERGER_PAIRS);
          expect(merged.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0637, mergedInto: expect.objectContaining({ word }) }));
          expect(merged.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x062a, geminated: true, mergedFrom: expect.any(Array) }));
        }
      }
    }
  });
  it("does not invent the merger without a following tāʾ", () => {
    const verse = tokenize("حَطَّ");
    const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    expect(withMergerPartners(reading, QALUN_MERGER_PAIRS).items.some((item) => "mergedInto" in item && item.mergedInto)).toBe(false);
  });
});
