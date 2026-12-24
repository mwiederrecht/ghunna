import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(stop = false, surah = 1) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(1, 3)!, tokens = tokenize(text, { profile: "kfgqpc" });
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 0 } : { startFresh: true }, "continue")), { verseRef: { surah, ayah: 3 } });
}

describe("Qālūn's maliki", () => {
  it("reads the first word without a long alif", () => {
    const reading = read();
    expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
    expect(reading.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.word === 0)).toBe(false);
  });
  it("stops on the kāf and requires its own location", () => {
    expect(read(true).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0643, stopTail: true }));
    expect(read(false, 2).items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
});
