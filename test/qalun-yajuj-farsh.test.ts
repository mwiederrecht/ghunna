import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["18:90:4", "18:90:5", "21:95:3", "21:95:4"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Nāfiʿ's yājūj and mājūj", () => {
  it("sounds the long alif and no hamzah at all four cited words", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [852] }));
        expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === site.word)).toBe(false);
        expect(reading.items.some((item) => item.kind === "vowel" && item.vowel === "fatha" && item.length === "long" && item.origin.word === site.word)).toBe(true);
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.poemLines.includes(852)) ?? false).toBe(false);
    }
  });
});
