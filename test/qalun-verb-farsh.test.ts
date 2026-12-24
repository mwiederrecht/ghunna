import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["3:48:15", "2:283:17", "2:283:20", "3:133:0", "3:146:3"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Qālūn's cited verbal farsh", () => {
  it("resolves each word in connection and across stops and starts", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, site.word ? { stopAt: site.word - 1 } : { startFresh: true }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }),
          selected: site.readings[0], poemLines: [...site.poemLines] }));
        if ("yaIdafah" in site && boundary.stopAt !== site.word)
          expect(read.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", origin: expect.objectContaining({ word: site.word }) }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: site.surah + 1, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === site.word && entry.poemLines.includes(site.poemLines[0])) ?? false).toBe(false);
    }
  });
});
