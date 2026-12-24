import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's kasrah on the cited inna forms in al-Jinn", () => {
  it("resolves and cites all thirteen words at each boundary", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const ayah of [...Array.from({ length: 12 }, (_, i) => i + 3), 19]) {
      const text = corpus.get(72, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, 72, ayah)!;
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: aligned, verseRef: { surah: 72, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0), `72:${ayah}`).toBe(false);
        expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === 0 && item.vowel === "kasra"), `72:${ayah}`).toBe(true);
        expect(reading.farshReadings?.some((item) => item.origin.word === 0 && item.poemLines.includes(ayah === 19 ? 1085 : 1084)), `72:${ayah}`).toBe(true);
      }
    }
    const text = corpus.get(72, 18)!, verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
      { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 72, 18)!, verseRef: { surah: 72, ayah: 18 } });
    expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === 0 && item.vowel === "kasra")).toBe(false);
  });
});
