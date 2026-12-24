import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { nasalAnalysis } from "../src/riwayat/common/nasal.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(start?: "original" | "wasl-naql" | "lam-naql", surah = 53) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(53, 49)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const params = { ...QALUN, ...(start ? { ulaStart: start } : {}) };
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, start ? { stopAt: 2 } : {}, "continue")),
    { verseRef: { surah, ayah: 49 }, riwayah: params });
}

describe("Qālūn's ʿādan al-ūlā", () => {
  it("transfers the vowel and merges tanwīn in connection", () => {
    const reading = read();
    expect(reading.items.some((item) => item.kind === "unresolved" && (item.origin.word === 2 || item.origin.word === 3))).toBe(false);
    expect(nasalAnalysis(reading).annotations).toContainEqual(expect.objectContaining({ rule: "idgham-bila-ghunnah" }));
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", base: 0x0624, state: "realized", vowel: null }));
    expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "naql", wajh: { selected: "connected-naql", options: ["connected-naql"] } }));
  });
  it("offers the preferred original start and the two transferred starts", () => {
    for (const start of ["original", "wasl-naql", "lam-naql"] as const) {
      const reading = read(start);
      expect(nasalAnalysis(reading).annotations.some((a) => a.rule === "idgham-bila-ghunnah")).toBe(false);
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ wajh: { selected: start, options: ["original", "wasl-naql", "lam-naql"] } }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "wasl", state: start === "lam-naql" ? "omitted" : "realized", origin: expect.objectContaining({ word: 3 }) }));
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", vowel: start === "original" ? "damma" : null, origin: expect.objectContaining({ word: 3 }) }));
    }
  });
  // The pair ʿādan al-ūlā stands once in the Qurʾān, so its two words
  // identify it; a verse number is not needed.
  it("recognizes the pair by its words", () => {
    expect(read(undefined, 54).lexicalChoices).toContainEqual(expect.objectContaining({ rule: "naql", poemLines: [230, 231, 232, 233] }));
  });
});
