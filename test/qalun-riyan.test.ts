import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(stop = false, ayah = 74) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(19, 74)!, tokens = tokenize(text, { profile: "kfgqpc" });
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 8 } : {}, "continue")), { verseRef: { surah: 19, ayah }, riwayah: QALUN });
}

describe("Qālūn's riʾyan", () => {
  it("replaces the hamzah and merges the yāʾs", () => {
    const reading = read();
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced", origin: expect.objectContaining({ word: 8 }) }));
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, geminated: true, origin: expect.objectContaining({ word: 8 }) }));
    expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "ibdal-hamzah", citation: { text: "shatibiyyah", lines: [866] } }));
  });
  it("retains the reading with ʿiwaḍ at a stop, only at the cited site", () => {
    expect(maddRules(read(true), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-iwad", counts: 2 }));
    expect(read(false, 73).items.some((item) => item.kind === "unresolved" && item.origin.word === 8)).toBe(true);
  });
});
