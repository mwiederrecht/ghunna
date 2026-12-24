import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's tadhdhakkarūn", () => {
  it("doubles the dhāl at cited occurrences in connection, stops and starts", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[6, 153, 34], [7, 2, 13], [7, 56, 28]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const raw = readingInput(verse, boundariesFor(verse, boundary, "continue"));
        for (const input of [raw, raw.map((item) => item.kind === "position" && item.position.word === word && item.position.base === 0x0630 ?
          { ...item, position: { ...item.position, shadda: false } } : item)]) {
          const read = qalunReading(text, input, { verseRef: { surah, ayah } });
          expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
          expect(read.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0630, geminated: true, origin: expect.objectContaining({ word }) }));
          expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [677, 681] }));
        }
      }
    }
  });
  it("does not select the family for a different word", () => {
    const text = "تَذْكُرُونَ", verse = tokenize(text, { profile: "kfgqpc" });
    const read = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), {});
    expect(read.farshReadings?.some((entry) => entry.poemLines.includes(677)) ?? false).toBe(false);
  });
});
