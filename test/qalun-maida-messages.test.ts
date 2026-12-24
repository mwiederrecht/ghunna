import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { SMALL_YEH } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["5:55:0", "5:69:13", "6:125:17"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Nāfiʿ's cited message forms", () => {
  it("resolves each word and independently links the suffixed hāʾ", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const boundary of [{}, { stopAt: site.word }, site.word ? { stopAt: site.word - 1 } : { startFresh: true }]) {
        const input = readingInput(verse, boundariesFor(verse, boundary, "continue"));
        for (const variant of [input, input.filter((item) => item.kind !== "position" || item.position.word !== site.word || item.position.base !== SMALL_YEH)]) {
          const reading = withHaKinayah(qalunReading(text, variant, { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } }), qalunHaPolicy(QALUN));
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
          expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [...site.poemLines] }));
          if (site.word !== 0) {
            const stopped = "stopAt" in boundary && boundary.stopAt === site.word;
            expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha" && item.origin.word === site.word)).toBe(!stopped);
          }
        }
      }
    }
  });
});
