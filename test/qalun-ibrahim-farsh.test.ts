import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's raised divine name in Ibrāhīm", () => {
  it("keeps the cited vowel in connection and restores waṣl at a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(14, 3)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const boundary of [{}, { stopAt: 0 }, { startFresh: true }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 14, ayah: 3 } });
      expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: 0 }), poemLines: [797, 798, 799] }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sourceVowel: "damma", origin: expect.objectContaining({ word: 0 }) }));
      if ("startFresh" in boundary) expect(reading.items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "fatha", origin: expect.objectContaining({ word: 0 }) }));
    }
    const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 14, ayah: 4 } });
    expect(near.farshReadings?.some((item) => item.poemLines.includes(797)) ?? false).toBe(false);
  });
});
