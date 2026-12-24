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

function read(stopAt?: number, surah = 6) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(6, 164)!, tokens = tokenize(text, { profile: "kfgqpc" });
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, stopAt === undefined ? {} : { stopAt }, "continue")),
    { verseRef: { surah, ayah: 164 }, riwayah: QALUN });
}

describe("Qālūn's maḥyāya", () => {
  it("resolves the sākin possessive yāʾ and the necessary six-count madd", () => {
    const reading = read();
    expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "ya-idafah", wajh: { selected: "sukun", options: ["sukun"] } }));
    expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-mukhaffaf", counts: 6 }));
  });
  it("keeps the reading at a stop or after a fresh start", () => {
    for (const stopAt of [3, 4]) {
      const reading = read(stopAt);
      expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-mukhaffaf", counts: 6 }));
    }
  });
  it("does not identify the word from its spelling alone", () => {
    expect(read(undefined, 7).lexicalChoices).toBeUndefined();
  });
});
