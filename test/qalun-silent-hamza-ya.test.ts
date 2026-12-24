import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { YEH } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { alignWord } from "../src/riwayat/common/align-word.js";

describe("the extra spelling yāʾ after hamzah", () => {
  it("leaves the carrier silent in the independently aligned noun families", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[10, 15, 23], [16, 90, 5], [20, 128, 13], [35, 43, 4], [42, 48, 10]] as const) {
      const original = corpus.get(surah, ayah)!;
      for (const text of [original, original.replaceAll("ےْ", "ے")]) {
        const verse = tokenize(text, { profile: "kfgqpc" });
        for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
          const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
            { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
          const index = verse.words[word]!.letters.length - 1;
          expect(verse.words[word]!.letters[index]!.base).toBe(YEH);
          expect(reading.items.some((item) => item.kind === "omitted" && item.reason === "silent-always" && item.origin.word === word && item.origin.letter === index), `${surah}:${ayah}`).toBe(true);
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}`).toBe(false);
        }
      }
    }
    const near = tokenize("شُرَكَائِي"), input = readingInput(near, boundariesFor(near, {}, "continue"));
    const positions = input.flatMap((item) => item.kind === "position" ? [item.position] : []);
    expect(alignWord(positions, near.words[0]!, { start: false, families: [] }).positions?.at(-1)?.silent).toBeNull();
  });
});
