import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["11:67:6", "25:38:1", "29:38:1", "53:50:0"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Qālūn's tanwīn on thamūd", () => {
  it("sounds tanwīn in connection and ʿiwaḍ at a stop at all four sites", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, site.word ? { stopAt: site.word - 1 } : { startFresh: true }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        const stopping = "stopAt" in boundary && boundary.stopAt === site.word;
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [762, 763] }));
        expect(reading.items.some((item) => item.kind === "tanwin" && item.origin.word === site.word)).toBe(!stopping);
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "iwad" && item.origin.word === site.word)).toBe(stopping);
      }
    }
    const text = corpus.get(11, 60)!, verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 11, ayah: 60 } });
    expect(reading.farshReadings?.some((entry) => entry.poemLines.includes(762)) ?? false).toBe(false);
  });
});
