import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["13:5:7", "17:49:5", "17:98:10", "23:83:6", "32:9:5", "37:16:5", "37:53:5", "56:50:7", "27:69:3", "79:11:0"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Nāfiʿ's declarative members of repeated interrogatives", () => {
  it("uses one hamzah at each cited site in connection, stop and start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, site.word ? { stopAt: site.word - 1 } : { startFresh: true }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.items.filter((item) => item.kind === "hamzah" && item.origin.word === site.word)).toHaveLength(1);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [789, 790, 791, 792, 793] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.poemLines.includes(789)) ?? false).toBe(false);
    }
  });
});
