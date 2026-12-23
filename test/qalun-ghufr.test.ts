import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's passive ghufr readings", () => {
  it("uses the named form at each recitation-specific location", () => {
    for (const [surah, ayah, word, first, name] of [[2, 57, 15, 0x064a, "yughfar"], [7, 161, 15, 0x062a, "tughfar"]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: first, origin: expect.objectContaining({ word, letter: 0 }) }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ selected: { name, option: "passive" }, poemLines: [456, 457] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah, ayah: ayah + 1 } });
      expect(near.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(true);
    }
  });
});
