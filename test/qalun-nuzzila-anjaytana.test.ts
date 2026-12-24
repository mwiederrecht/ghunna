import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["4:139:1", "6:64:11", "6:65:2"].includes([s.surah, s.ayah, s.word].join(":")));

describe("cited nuzzila and anjaytanā forms", () => {
  it("resolves each form in connection, at a stop and at a start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), selected: site.readings[0], poemLines: [...site.poemLines] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.poemLines.includes(site.poemLines[0])) ?? false).toBe(false);
    }
  });
  it("sounds nuzzila with ḍammah and kasrah and drops its final vowel at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(4, 139)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const stop of [false, true]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 1 } : {}, "continue")), { verseRef: { surah: 4, ayah: 139 } });
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", length: "short", origin: expect.objectContaining({ word: 1, letter: 0 }) }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "short", origin: expect.objectContaining({ word: 1, letter: 1 }) }));
      expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === 1 && item.origin.letter === 2)).toBe(!stop);
    }
  });
});
