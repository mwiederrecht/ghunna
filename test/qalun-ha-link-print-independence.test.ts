import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { HEH } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn hāʾ readings and printed link signs", () => {
  it("does not change a known ṣilah or qaṣr when the small link is removed or added", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, expected] of [[2, 247, 30, "sila"], [2, 95, 16, "sila"], [2, 1, 5, "qasr"]] as const) {
      const original = corpus.get(surah, ayah)!, token = tokenize(original, { profile: "kfgqpc" }).words[word]!, cps = [...original];
      const written = cps.slice(token.start, token.end).join("");
      const changed = expected === "sila" ? written.replace(/[ۥۦ]/u, "") : `${written}ۦ`;
      for (const text of [original, [...cps.slice(0, token.start), ...changed, ...cps.slice(token.end)].join("")]) {
        const verse = tokenize(text, { profile: "kfgqpc" });
        for (const boundary of [{}, { stopAt: word - 1 }]) {
          const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
            { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
          const reading = withHaKinayah(raw, qalunHaPolicy(QALUN));
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}`).toBe(false);
          expect(reading.items.some((item) => item.kind === "consonant" && item.base === HEH && item.origin.word === word && item.haKinayah === expected), `${surah}:${ayah}`).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.cause === "sila-ha"), `${surah}:${ayah}`).toBe(expected === "sila");
        }
      }
    }
  });
});
