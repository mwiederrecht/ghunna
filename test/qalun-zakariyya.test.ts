import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's zakariyyāʾ", () => {
  it("retains the hamzah throughout the cited lexical family, including stops", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    let found = 0;
    for (const [surah, ayah] of [[3, 37], [3, 38], [6, 86], [19, 1], [19, 6], [21, 88]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const w of verse.words.filter((word) => word.letters.some((letter, i) => letter.base === 0x0632 && word.letters[i + 1]?.base === 0x0643 && word.letters[i + 2]?.base === 0x0631))) {
        found++;
        for (const boundary of [{}, { stopAt: w.index }, w.index ? { stopAt: w.index - 1 } : { startFresh: true }]) {
          const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah, ayah } });
          expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === w.index), `${surah}:${ayah}:${w.index}`).toBe(false);
          expect(read.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", origin: expect.objectContaining({ word: w.index }) }));
          expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: w.index }),
            selected: { name: "zakariyyāʾ", option: "hamza" }, poemLines: [553] }));
        }
      }
    }
    expect(found).toBeGreaterThanOrEqual(7);
  });
  it("does not invent a hamzah in an unrelated spelling", () => {
    const text = "زَكَرِيَّا", verse = tokenize(text, { profile: "kfgqpc" });
    const read = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), {});
    expect(read.farshReadings?.some((entry) => entry.parameter === "fixed" && entry.poemLines.includes(553)) ?? false).toBe(false);
  });
});
