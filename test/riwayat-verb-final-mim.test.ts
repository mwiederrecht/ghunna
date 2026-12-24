import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { MEEM } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { PRONOMINAL_MIM } from "../src/riwayat/common/plural-mim.js";
import { mimJamRules, withMimJam } from "../src/riwayat/common/mim-jam.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("root-final mīm and plural suffix mīm", () => {
  it("excludes the ḥ-k-m verb while retaining genuine plural suffixes", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [{ surah: 5, ayah: 44, word: 6, plural: false }, { surah: 5, ayah: 46, word: 34, plural: false },
      { surah: 5, ayah: 49, word: 0, plural: false }, { surah: 5, ayah: 51, word: 1, plural: false },
      { surah: 5, ayah: 96, word: 10, plural: true }, { surah: 8, ayah: 47, word: 7, plural: true }];
    for (const site of sites) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const stop of [false, true]) {
        const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: site.word } : {}, "continue")),
          { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
        const mim = raw.items.filter((item) => item.kind === "consonant" && item.base === MEEM && item.origin.word === site.word).at(-1);
        expect(mim, `${site.surah}:${site.ayah}:${site.word}`).toBeDefined();
        if (!mim || !("origin" in mim)) throw new Error("Expected resolved mīm");
        expect(PRONOMINAL_MIM.isMimJam(mim.origin, raw), `${site.surah}:${site.ayah}:${site.word}:stop=${stop}`).toBe(site.plural);
        const reading = withMimJam(raw, { ...QALUN, mimJam: "sila" }, PRONOMINAL_MIM);
        const range = mim.origin.range;
        expect(mimJamRules(reading).some((a) => a.range[0] === range[0]), `${site.surah}:${site.ayah}:${site.word}:stop=${stop}`).toBe(site.plural && !stop);
      }
    }
  });
});
