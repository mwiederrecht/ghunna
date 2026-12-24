import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { HAMZA_FAMILY, WAW } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("written wāw in ulāʾi and sa-urīkum", () => {
  it("omits the lexical carrier without inventing badal", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of [{ surah: 3, ayah: 119, word: 1 }, { surah: 20, ayah: 82, word: 2 },
      { surah: 7, ayah: 145, word: 17 }, { surah: 21, ayah: 37, word: 4 }]) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      const word = verse.words[site.word]!, i = word.letters.findIndex((letter, index) => letter.base === WAW && HAMZA_FAMILY.has(word.letters[index - 1]?.base ?? -1));
      expect(i).toBeGreaterThan(0);
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "omitted" && item.reason === "silent-always" && item.origin.word === site.word && item.origin.letter === i), `${site.surah}:${site.ayah}:${site.word}`).toBe(true);
        expect(maddRules(reading, QALUN).some((a) => a.rule === "madd-badal" && a.range[0] === word.letters[i]!.start)).toBe(false);
      }
    }
    const text = "أُوتُوا", target = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(target, boundariesFor(target, {}, "continue")), { alignedSourceWords: tokenize(text).words });
    expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal" }));
  });
});
