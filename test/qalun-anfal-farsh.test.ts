import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["7:193:5", "7:202:1", "8:9:10", "8:18:3", "8:43:7", "8:60:1"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Qālūn's cited al-Anfāl readings", () => {
  it("resolves the cited forms in connection, at a stop and from a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [...site.poemLines] }));
        if (site.surah === 8 && site.ayah === 43) {
          const ys = reading.items.filter((item) => item.kind === "consonant" && item.origin.word === site.word && item.base === 0x064a);
          const stopping = "stopAt" in boundary && boundary.stopAt === site.word;
          expect(ys).toHaveLength(stopping ? 1 : 2);
          expect(ys[0]).toEqual(expect.objectContaining({ sourceVowel: "kasra", geminated: false }));
          if (stopping) expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", vowel: "kasra", stopTail: true, origin: expect.objectContaining({ word: site.word }) }));
        }
      }
      const wrongRef = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(wrongRef.farshReadings?.some((item) => item.origin.word === site.word && item.poemLines.includes(site.poemLines[0])) ?? false).toBe(false);
    }
  });
});
