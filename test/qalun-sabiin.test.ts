import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_FARSH } from "../src/riwayat/qalun/farsh-readings.js";

const QALUN_SABIIN = QALUN_FARSH.filter((row) => row.poemLines[0] === 460);

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's ṣābīn and ṣābūn", () => {
  it("omits the hamzah at all three cited locations in every boundary state", () => {
    for (const site of QALUN_SABIIN) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === site.word)).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ poemLines: [460, 461] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah + 1 } });
      expect(near.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(true);
    }
  });
});
