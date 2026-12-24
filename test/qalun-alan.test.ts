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
function read(ayah: 51 | 91, selected: "ibdal" | "tashil", length: 2 | 6 = 6, stop = false, ref: number = ayah) {
  const text = corpus.get(10, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), word = ayah === 51 ? 6 : 0;
  const params = { ...QALUN, interrogativeWasl: selected, alanIbdalLength: length };
  const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: word } : { startFresh: true }, "continue")),
    { verseRef: { surah: 10, ayah: ref }, riwayah: params });
  return { reading, params, word };
}

describe("Qālūn's two interrogative āl-āna sites", () => {
  it("transfers the lexical hamzah and offers the replacement lengths", () => {
    for (const ayah of [51, 91] as const) for (const length of [6, 2] as const) {
      const { reading, params, word } = read(ayah, "ibdal", length);
      expect(reading.items.some((x) => x.kind === "unresolved" && x.origin.word === word)).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "omitted", origin: expect.objectContaining({ word }) }));
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: { selected: "ibdal", options: ["ibdal", "tashil"] } }));
      expect(maddRules(reading, params)).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-mukhaffaf", counts: length,
        wajh: { selected: String(length), options: ["6", "2"] } }));
    }
  });
  it("offers softening and preserves the stop-induced length of the second alif", () => {
    for (const ayah of [51, 91] as const) {
      const { reading, params, word } = read(ayah, "tashil", 6, true);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word }) }));
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima" }));
      expect(maddRules(reading, params)).toContainEqual(expect.objectContaining({ rule: "madd-arid-lissukun", wajh: { selected: "2", options: ["2", "4", "6"] } }));
    }
  });
  it("does not infer the special word from an unrelated verse", () => {
    const { reading, word } = read(51, "ibdal", 6, false, 50);
    expect(reading.items.some((x) => x.kind === "unresolved" && x.origin.word === word)).toBe(true);
  });
});
