import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's two readings of li-ahaba", () => {
  it("names both readings and realizes the selected consonant in connection, stop and start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(19, 18)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const selected of ["ya", "hamza"] as const) for (const boundary of [{}, { stopAt: 5 }, { stopAt: 4 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
        { verseRef: { surah: 19, ayah: 18 }, riwayah: { ...QALUN, liAhaba: selected } });
      expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: 5 }),
        parameter: "liAhaba", selected: expect.objectContaining({ option: selected }),
        readings: [expect.objectContaining({ option: "ya" }), expect.objectContaining({ option: "hamza" })], poemLines: [862] }));
      expect(reading.items.some((item) => "origin" in item && item.origin.word === 5 && (selected === "ya" ? item.kind === "consonant" && item.base === 0x064a : item.kind === "hamzah"))).toBe(true);
    }
    const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 19, ayah: 19 } });
    expect(near.farshReadings?.some((entry) => entry.parameter === "liAhaba") ?? false).toBe(false);
  });
});
