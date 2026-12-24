import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { YEH } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("the written yāʾ in malaʾihī", () => {
  it("does not sound the carrier and links the following possessive hāʾ", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[7, 102, 8], [10, 75, 8], [11, 97, 2]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        const yeh = verse.words[word]!.letters.findIndex((letter) => letter.base === YEH);
        expect(yeh).toBeGreaterThan(-1);
        expect(reading.items.some((item) => item.kind === "omitted" && item.reason === "silent-always" && item.origin.word === word && item.origin.letter === yeh), `${surah}:${ayah}`).toBe(true);
        const annotations = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...boundary }).annotations;
        expect(annotations.some((item) => item.rule === "sila-ha-kinayah" && item.range[0] >= verse.words[word]!.start && item.range[0] < verse.words[word]!.end), `${surah}:${ayah}`).toBe(!("stopAt" in boundary && boundary.stopAt === word));
      }
    }
  });
});
