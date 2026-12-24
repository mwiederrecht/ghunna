import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["18:62:10", "48:10:20"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Qālūn's cited hāʾ vowels", () => {
  it("preserves the kasrah in connection and identifies the word at a stop or start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [844] }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sourceVowel: "kasra", origin: expect.objectContaining({ word: site.word }) }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.poemLines.includes(844)) ?? false).toBe(false);
    }
  });
});
