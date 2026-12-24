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

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);
function read(ayah: 50 | 53, boundary: "continue" | "stop" | "start" = "continue", ref: number = ayah) {
  const text = corpus.get(33, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), word = ayah === 50 ? 32 : 6;
  const opts = boundary === "stop" ? { stopAt: word } : boundary === "start" ? { stopAt: word - 1 } : {};
  return { word, reading: qalunReading(text, readingInput(verse, boundariesFor(verse, opts, "continue")), { verseRef: { surah: 33, ayah: ref } }) };
}

describe("the two Qālūn al-nabīʾ junctions", () => {
  it("realizes the ordinary hamzah of the prophet family", () => {
    for (const text of ["اَلنَّبِيٓءُ", "اَلنَّبِيٓـِٕۧنَ", "أَنْبِئَآءَ", "وَالنُّبُوٓءَةَ"]) for (const stop of [false, true]) {
      const verse = tokenize(text, { profile: "kfgqpc" });
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, { startFresh: true }, stop ? "stop" : "continue")), {});
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized" }));
      expect(reading.farshReadings).toContainEqual(expect.objectContaining({ selected: { name: "realized hamzah", option: "hamzah" }, poemLines: [458, 459] }));
    }
    const text = "نَبِيَ", verse = tokenize(text, { profile: "kfgqpc" });
    expect(qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), {}).items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("replaces the hamzah with geminated yāʾ in connection and at a fresh start", () => {
    for (const ayah of [50, 53] as const) for (const boundary of ["continue", "start"] as const) {
      const { reading, word } = read(ayah, boundary);
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced", origin: expect.objectContaining({ word }) }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, geminated: true, origin: expect.objectContaining({ word }) }));
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalimatayn", citation: { text: "shatibiyyah", lines: [458, 459] } }));
    }
  });
  it("restores the hamzah when stopped and limits the exception to its two sites", () => {
    for (const ayah of [50, 53] as const) {
      const { reading, word } = read(ayah, "stop");
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", stopTail: true, origin: expect.objectContaining({ word }) }));
      expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
      const near = read(ayah, "continue", 49);
      expect(near.reading.items.some((item) => item.kind === "unresolved" && item.origin.word === near.word)).toBe(true);
    }
  });
  it("restores the lexical fatḥ tanwīn on the hamzah, including at a stop", () => {
    for (const text of ["نَبِيٓـٔاٗ", "وَنَبِيٓـٔاٗ", "نَّبِيٓـٔاٗ"]) for (const mode of ["continue", "stop"] as const) {
      const verse = tokenize(text, { profile: "kfgqpc" });
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)), {});
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
      if (mode === "stop") expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-iwad", counts: 2 }));
    }
  });
});
