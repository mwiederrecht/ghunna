import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { nasalAnalysis } from "../src/riwayat/common/nasal.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["7:56:4", "25:48:4", "27:65:9"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Nāfiʿ's nushuran before bayna", () => {
  it("derives tanwīn and iqlāb independently of the printed mīm in all three sites", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of sites) {
      const original = corpus.get(site.surah, site.ayah)!, aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const text of [original, original.replaceAll("ۢ", "")]) {
        const verse = tokenize(text, { profile: "kfgqpc" });
        for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
          const stop = "stopAt" in boundary && boundary.stopAt === site.word;
          const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
            { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
          expect(reading.items.some((item) => item.kind === "tanwin" && item.origin.word === site.word)).toBe(!stop);
          expect(nasalAnalysis(reading).annotations.some((item) => item.rule === "iqlab" && item.range[0] >= verse.words[site.word]!.start && item.range[0] < verse.words[site.word]!.end)).toBe(!stop);
        }
      }
      const verse = tokenize(original, { profile: "kfgqpc" });
      const near = qalunReading(original, readingInput(verse, boundariesFor(verse, {}, "continue")),
        { alignedSourceWords: aligned, verseRef: { surah: 114, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.poemLines.includes(687)) ?? false).toBe(false);
    }
  });
});
