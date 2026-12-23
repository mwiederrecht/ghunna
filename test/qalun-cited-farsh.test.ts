import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_CITED_FARSH } from "../src/riwayat/qalun/cited-farsh.js";

describe("cited Qālūn farsh words", () => {
  it("resolves each fixed lexical form in connection, at a stop and at a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of QALUN_CITED_FARSH) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }),
          selected: site.readings[0], poemLines: [...site.poemLines] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: site.surah + 1, ayah: site.ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === site.word && entry.poemLines.includes(site.poemLines[0])) ?? false).toBe(false);
    }
  });
});
