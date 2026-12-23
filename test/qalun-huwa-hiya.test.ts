import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function pair(target: string, source: string, stop = false) {
  const tokens = tokenize(target, { profile: "kfgqpc" });
  return qalunReading(target, readingInput(tokens, boundariesFor(tokens, {}, stop ? "stop" : "continue")), { alignedSourceWords: tokenize(source).words });
}

describe("Qālūn's huwa and hiya after a prefix", () => {
  it("derives the sākin hāʾ in all three prefix families", () => {
    for (const [target, source] of [["وَهْوَ", "وَهُوَ"], ["فَهْوَ", "فَهُوَ"], ["لَهْيَ", "لَهِيَ"]] as const) {
      for (const stop of [false, true]) {
        const reading = pair(target, source, stop);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sakin: true }));
      }
    }
  });
  it("keeps a free-standing huwa moving", () => {
    expect(pair("هُوَ", "هُوَ").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", length: "short" }));
  });
  it("restores the initial vowel on a fresh start after thumma", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(28, 61)!, tokens = tokenize(text, { profile: "kfgqpc" });
    const alignedSourceWords = Array.from({ length: 13 }, () => undefined as ReturnType<typeof tokenize>["words"][number] | undefined);
    alignedSourceWords[12] = tokenize("هُوَ").words[0];
    const read = (start: boolean) => qalunReading(text, readingInput(tokens, boundariesFor(tokens, start ? { stopAt: 11 } : {}, "continue")),
      { alignedSourceWords, verseRef: { surah: 28, ayah: 61 } });
    expect(read(false).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sakin: true, origin: expect.objectContaining({ word: 12 }) }));
    expect(read(true).items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", origin: expect.objectContaining({ word: 12 }) }));
  });
});
