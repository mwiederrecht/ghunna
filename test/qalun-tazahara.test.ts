import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's doubled ẓāʾ in tazāharā", () => {
  it("uses the reading at both cited locations, independent of the printed shaddah", () => {
    for (const [surah, ayah, word] of [[2, 84, 10], [66, 4, 8]] as const) {
      const original = corpus.get(surah, ayah)!;
      for (const text of [original, original.replace("ظَّ", "ظَ")]) for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const verse = tokenize(text, { profile: "kfgqpc" });
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0638, geminated: true, origin: expect.objectContaining({ word }) }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ poemLines: [465] }));
      }
      const verse = tokenize(original, { profile: "kfgqpc" });
      const near = qalunReading(original, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah, ayah: ayah + 1 } });
      expect(near.farshReadings).toBeUndefined();
    }
  });
});
