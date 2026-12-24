import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { SMALL_WAW } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn farsh independent of a written hāʾ link", () => {
  it("selects the cited word and sounds its link whether its mark is present or absent", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[2, 234, 16], [2, 234, 19], [2, 243, 7]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const base = readingInput(verse, boundariesFor(verse, boundary, "continue"));
        for (const input of [base, base.filter((item) => item.kind !== "position" || item.position.word !== word || item.position.base !== SMALL_WAW)]) {
          const reading = withHaKinayah(qalunReading(text, input, { alignedSourceWords: aligned, verseRef: { surah, ayah } }), qalunHaPolicy(QALUN));
          expect(reading.farshReadings?.some((entry) => entry.origin.word === word)).toBe(true);
          const stopping = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha" && item.origin.word === word),
            `${surah}:${ayah}:${word} ${JSON.stringify(boundary)} mark=${input.length === base.length}`).toBe(!stopping);
        }
      }
    }
  });
});
