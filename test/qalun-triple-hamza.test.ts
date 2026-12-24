import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { withInWordHamzas } from "../src/riwayat/common/inword-hamza.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { qalunInWordHamzaPolicy } from "../src/riwayat/qalun/inword-hamza.js";
import { QALUN_TRIPLE_HAMZA } from "../src/riwayat/qalun/inword-hamza.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's words with three underlying hamzahs", () => {
  it("softens the second, replaces the third, and inserts no separating alif", () => {
    for (const site of QALUN_TRIPLE_HAMZA) {
      const original = corpus.get(site.surah, site.ayah)!;
      for (const text of [original, original.replace("۬", "")]) for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const verse = tokenize(text, { profile: "kfgqpc" }), verseRef = { surah: site.surah, ayah: site.ayah };
        const base = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef });
        const reading = withInWordHamzas({ ...base, verseRef }, QALUN, qalunInWordHamzaPolicy);
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word: site.word, letter: 1 }) }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced", origin: expect.objectContaining({ word: site.word, letter: 2 }) }));
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "hamza-fasl" && item.origin.word === site.word)).toBe(false);
        expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal", counts: 2 }));
        expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: { selected: "tashil-no-fasl", options: ["tashil-no-fasl"] } }));
      }
      const verse = tokenize(original, { profile: "kfgqpc" });
      const near = qalunReading(original, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: site.surah, ayah: site.ayah + 1 } });
      expect(near.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(true);
    }
  });
});
