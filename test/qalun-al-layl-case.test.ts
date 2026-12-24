import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { articleRules } from "../src/riwayat/common/article.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Nāfiʿ's genitive al-layli", () => {
  it("resolves the case and coalesced article in all boundary settings", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const text = corpus.get(6, 97)!, verse = tokenize(text, { profile: "kfgqpc" });
    for (const boundary of [{}, { stopAt: 3 }, { stopAt: 2 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
        { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 6, 97)!, verseRef: { surah: 6, ayah: 97 } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 3)).toBe(false);
      expect(reading.farshReadings?.some((item) => item.origin.word === 3 && item.poemLines.includes(655))).toBe(true);
      expect(articleRules(reading).some((item) => item.rule === "lam-shamsiyyah" && item.range[0] >= verse.words[3]!.start && item.range[0] < verse.words[3]!.end)).toBe(true);
    }
  });
});
