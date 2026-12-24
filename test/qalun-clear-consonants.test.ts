import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { clearConsonantRules } from "../src/riwayat/common/clear-consonants.js";
import { qalunClearConsonants } from "../src/riwayat/qalun/clear-consonants.js";

describe("Qālūn's clear consonants where another reader merges", () => {
  it("labels sourced particles, jussive rāʾ and feminine tāʾ only across connection", () => {
    for (const text of ["قَدْ سَمِعَ", "وَلَقَدْ جَاءَ", "إِذْ جَعَلْنَا", "بَلْ تَأْتِيهِمْ", "نَغْفِرْ لَكُمْ", "كَذَّبَتْ ثَمُودُ"]) {
      const verse = tokenize(text);
      const read = (stop: boolean, startFresh = false) => resolveReading(text, readingInput(verse,
        boundariesFor(verse, { ...(stop ? { stopAt: 0 } : {}), startFresh }, "continue")));
      expect(clearConsonantRules(read(false), qalunClearConsonants), text).toContainEqual(expect.objectContaining({ rule: "izhar-riwayah" }));
      expect(clearConsonantRules(read(true), qalunClearConsonants), text).toEqual([]);
      expect(clearConsonantRules(read(false, true), qalunClearConsonants), text).toHaveLength(1);
    }
    const text = "قَدَرَ سَمِعَ", verse = tokenize(text);
    expect(clearConsonantRules(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunClearConsonants)).toEqual([]);
  });
  it("emits the clear labels at the cited Qālūn corpus junctions", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [ayah, index] of [[57, 15], [91, 0]] as const) {
      const text = corpus.get(2, ayah)!, word = tokenize(text, { profile: "kfgqpc" }).words[index]!;
      const atWord = (annotation: { rule: string; range: [number, number] }) => annotation.rule === "izhar-riwayah" &&
        annotation.range[0] >= word.start && annotation.range[0] < word.end;
      expect(annotateVerse(2, ayah, { corpus, riwayah: QALUN }).annotations.some(atWord), `2:${ayah}`).toBe(true);
      expect(annotateVerse(2, ayah, { corpus, riwayah: QALUN, stopAt: index }).annotations.some(atWord), `2:${ayah}:stop`).toBe(false);
    }
  });
});
