import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_ALLAI } from "../src/riwayat/qalun/hamza-words.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's al-lāʾī", () => {
  it("realizes the hamzah and omits the written yāʾ at all four sites", () => {
    for (const site of QALUN_ALLAI) {
      const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
      for (const stop of [false, true]) {
        const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: site.word } : {}, "continue")),
          { verseRef: { surah: site.surah, ayah: site.ayah }, riwayah: QALUN });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", origin: expect.objectContaining({ word: site.word }), ...(stop ? { stopTail: true } : {}) }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "omitted", base: 0x064a, reason: "silent-always", origin: expect.objectContaining({ word: site.word }) }));
        expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: stop ? 6 : 4 }));
      }
    }
  });
  // The poem gives this word one reading wherever it stands (965–966), so
  // the word itself identifies it, not a list of places.
  it("recognizes the word itself", () => {
    const site = QALUN_ALLAI[0]!, text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue")), { verseRef: { surah: 34, ayah: site.ayah } });
    expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
  });
});
