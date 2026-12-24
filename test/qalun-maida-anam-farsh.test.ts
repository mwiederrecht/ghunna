import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";
const sites = FIXED_READINGS.filter(s => ["5:97:27", "5:97:28", "5:109:11", "5:121:3", "6:28:10", "6:28:13", "6:56:3", "6:56:4", "6:81:3"].includes([s.surah, s.ayah, s.word].join(":")));

describe("Qālūn's cited readings in al-Māʾidah and al-Anʿām", () => {
  it("resolves each cited word in connection, at a stop and from a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [...site.poemLines] }));
        if (site.surah === 5 && site.ayah === 109 && "stopAt" in boundary && boundary.stopAt === site.word - 1)
          expect(reading.items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "damma", origin: expect.objectContaining({ word: site.word }) }));
      }
      const wrongRef = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: site.ayah } });
      expect(wrongRef.farshReadings?.some((item) => item.origin.word === site.word && item.poemLines.includes(site.poemLines[0])) ?? false).toBe(false);
    }
  });
});
