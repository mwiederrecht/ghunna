import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("independently recognized ordinary Qālūn words", () => {
  it("reads Hārūta, wa-Mārūta and wa-mā even when alignment is absent", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(2, 101)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const word of [21, 22, 23]) for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah: 101 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      expect(reading.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.word === word)).toBe(true);
    }
  });
  it("leaves an unrelated lookalike unresolved", () => {
    const text = "وَمِا", verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), {});
    expect(reading.items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("also reads independent bi-hā and inna when an alignment is missing", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [ayah, word] of [[131, 1], [139, 2], [164, 17], [258, 51]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      }
    }
  });
});
