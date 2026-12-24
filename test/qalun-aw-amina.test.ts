import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { WAW } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Nāfiʿ's aw amina", () => {
  it("reads a sākin wāw in connection and at a stop, and retains amina at a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(7, 97)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const boundary of [{}, { stopAt: 0 }, { startFresh: true }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 7, ayah: 97 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && (item.origin.word === 0 || item.origin.word === 1))).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: WAW, sakin: true, origin: expect.objectContaining({ word: 0 }) }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", origin: expect.objectContaining({ word: 1 }) }));
    }
    const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 114, ayah: 97 } });
    expect(near.farshReadings?.some((entry) => entry.poemLines.includes(692)) ?? false).toBe(false);
  });
});
