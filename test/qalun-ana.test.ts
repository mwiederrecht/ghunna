import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { qalunAnaReading, qalunAnaRules } from "../src/riwayat/qalun/ana.js";
import { maddRules } from "../src/riwayat/common/madd.js";

function read(text: string, source: string, params = QALUN, stopAt?: number) {
  const target = tokenize(text, { profile: "kfgqpc" });
  const alignedSourceWords = tokenize(source).words;
  const boundaries = boundariesFor(target, stopAt === undefined ? {} : { stopAt }, "continue");
  return qalunAnaReading(qalunReading(text, readingInput(target, boundaries), { alignedSourceWords }), params);
}

describe("Qālūn's anā before hamzah", () => {
  it("retains the alif before fatḥ and ḍamm hamzahs", () => {
    for (const [text, source] of [["أَنَا أَخُوكَ", "أَنَا۠ أَخُوكَ"], ["أَنَا أُحْيِي", "أَنَا۠ أُحْيِي"], ["وَأَنَا أَوَّلُ", "وَأَنَا۠ أَوَّلُ"]] as const) {
      const reading = read(text, source);
      expect(qalunAnaRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", lexeme: "ana", length: "long" }));
    }
  });
  it("names both readings before kasrah and avoids a duplicate madd", () => {
    const text = "أَنَا إِلَّا", source = "أَنَا۠ إِلَّا", reading = read(text, source);
    expect(qalunAnaRules(reading, QALUN)).toContainEqual(expect.objectContaining({ wajh: { selected: "ithbat-2", options: ["ithbat-2", "ithbat-4", "hadhf"] } }));
    expect(maddRules(reading, QALUN).some((a) => a.range[0] === reading.anaReadings?.[0]?.origin.range[0])).toBe(false);
    const qasr = { ...QALUN, anaKasra: "hadhf" as const };
    expect(qalunAnaRules(read(text, source, qasr), qasr)).toContainEqual(expect.objectContaining({ rule: "silent", wajh: { selected: "hadhf", options: ["ithbat-2", "ithbat-4", "hadhf"] } }));
  });
  it("does not link before a non-hamzah or across a stop", () => {
    expect(qalunAnaRules(read("أَنَا نَذِيرٌ", "أَنَا۠ نَذِيرٌ"), QALUN)).toEqual([]);
    expect(qalunAnaRules(read("أَنَا أَخُوكَ", "أَنَا۠ أَخُوكَ", QALUN, 0), QALUN)).toEqual([]);
  });
});
