import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { openingMimJunction } from "../src/riwayat/common/opening-junction.js";
import { openingRules } from "../src/riwayat/common/opening-rules.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(stopAt?: number) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(3, 1)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const alignedSourceWords = [undefined, tokenize("ٱللَّهُ").words[0]];
  const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, stopAt === undefined ? {} : { stopAt }, "continue")),
    { verseRef: { surah: 3, ayah: 1 }, alignedSourceWords });
  return openingMimJunction({ ...reading, verseRef: { surah: 3, ayah: 1 } }, QALUN);
}

describe("Qālūn's Āl ʿImrān opening", () => {
  it("resolves the names and the two lengths in its own verse count", () => {
    const reading = read();
    expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", opening: true, cause: "wasl-surface" }));
    expect(openingRules(reading, QALUN)).toContainEqual(expect.objectContaining({ counts: 6, wajh: { selected: "6", options: ["6", "2"] } }));
  });
  it("does not add the junction vowel after a stop", () => {
    const reading = read(0);
    expect(reading.openingJunctions).toBeUndefined();
    expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "wasl-surface")).toBe(false);
  });
  it("expands each cited opening in Qālūn's own first verse", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const surah of [2, 3, 7, 10, 11, 12, 13, 14, 15, 19, 20, 26, 27, 28, 29, 30, 31, 32, 36, 38, 40, 41, 42, 43, 44, 45, 46, 50, 68]) {
      const text = corpus.get(surah, 1)!, tokens = tokenize(text, { profile: "kfgqpc" });
      const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, "continue")), { verseRef: { surah, ayah: 1 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ opening: true, origin: expect.objectContaining({ word: 0 }) }));
      if (surah === 42) expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 1)).toBe(false);
    }
  });
});
