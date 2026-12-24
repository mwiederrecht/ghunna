import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_ZIYADA, qalunZiyada } from "../src/riwayat/qalun/ziyada.js";

describe("Qālūn's extra yāʾs", () => {
  it("keeps each cited yāʾ in connection and omits it at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[3, 20, 7], [17, 97, 4], [18, 17, 26], [18, 63, 4], [18, 65, 7],
      [18, 24, 18], [18, 38, 13], [18, 39, 3], [17, 62, 7], [20, 91, 8], [27, 37, 4], [11, 105, 1], [40, 38, 4], [42, 30, 2],
      [89, 4, 2], [89, 16, 2], [89, 18, 2], [50, 41, 3], [54, 8, 2]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah, ayah } });
        const sounds = read.items.filter((item) => "origin" in item && item.origin.word === word);
        expect(sounds.some((item) => item.kind === "unresolved"), `${surah}:${ayah}:${word}`).toBe(false);
        const stop = boundary.stopAt === word;
        expect(sounds.some((item) => item.kind === "vowel" && item.length === "long" && item.vowel === "kasra" &&
          item.origin.letter === verse.words[word]!.letters.length - 1)).toBe(!stop);
        expect(read.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-zaidah", selected: stop ? "hadhf" : "ithbat",
          origin: expect.objectContaining({ word }) }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: surah + 1, ayah } });
      expect(near.lexicalChoices?.some((choice) => choice.rule === "ya-zaidah" && choice.origin.word === word) ?? false).toBe(false);
    }
  });
  it("does not depend on the printed small yāʾ at a named site", () => {
    const sounds = (text: string, stop: boolean) => {
      const verse = tokenize(text, { profile: "kfgqpc" });
      const positions = readingInput(verse, boundariesFor(verse, {}, "continue"))
        .flatMap((item) => item.kind === "position" ? [{ ...item.position, word: 7 }] : []);
      const result = qalunZiyada(QALUN_ZIYADA[0]!, positions, true, stop);
      expect(result).toBeDefined();
      return result!.items.map((item) => "origin" in item ? { ...item, origin: undefined } : item);
    };
    for (const stop of [false, true]) expect(sounds("اِتَّبَعَنِۦ", stop)).toEqual(sounds("اِتَّبَعَنِ", stop));
  });
});
