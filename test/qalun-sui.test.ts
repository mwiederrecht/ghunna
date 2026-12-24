import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { crossHamzaRules } from "../src/riwayat/common/cross-hamza.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(selected: "ibdal-idgham" | "tashil", stop = false, surah = 12) {
  const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
  const text = loadRiwayahCorpus(rows).get(12, 53)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const params = { ...QALUN, suiIlla: selected };
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 6 } : {}, "continue")),
    { verseRef: { surah, ayah: 53 }, riwayah: params });
}

describe("Qālūn's bi-s-sūʾi illā", () => {
  it("records the two named readings and the replaced hamzah", () => {
    const reading = read("ibdal-idgham");
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced", origin: expect.objectContaining({ word: 6 }) }));
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0648, geminated: true, origin: expect.objectContaining({ word: 6 }) }));
    expect(crossHamzaRules(reading)).toContainEqual(expect.objectContaining({ wajh: { selected: "ibdal-idgham", options: ["ibdal-idgham", "tashil"] } }));
    expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 6)).toBe(false);
  });
  it("models softening with its available madd lengths", () => {
    const reading = read("tashil");
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word: 6 }) }));
    expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4, wajh: { selected: "4", options: ["2", "4"] } }));
  });
  it("restores the hamzah at a stop and does not match another verse", () => {
    const reading = read("ibdal-idgham", true);
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", stopTail: true, origin: expect.objectContaining({ word: 6 }) }));
    expect(crossHamzaRules(reading)).toEqual([]);
    expect(read("ibdal-idgham", false, 13).items.some((item) => item.kind === "unresolved" && item.origin.word === 6)).toBe(true);
  });
});
