import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { clearConsonantRules } from "../src/riwayat/common/clear-consonants.js";
import { qalunClearConsonants } from "../src/riwayat/qalun/clear-consonants.js";

describe("Qālūn's clear jussive bāʾ before fāʾ", () => {
  it("names the five cited verbs at a junction, and suppresses it at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah] of [[4, 73], [13, 5], [17, 63], [20, 95], [49, 11]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const target = verse.words.find((word, i) => word.letters.at(-1)?.base === 0x0628 &&
        verse.words[i + 1]?.letters[0]?.base === 0x0641)!;
      expect(target, `${surah}:${ayah}`).toBeDefined();
      const joined = annotateVerse(surah, ayah, { riwayah: QALUN, corpus });
      expect(joined.annotations).toContainEqual(expect.objectContaining({ rule: "izhar-riwayah", range: [target.letters.at(-1)!.start, expect.any(Number)] }));
      const stopped = annotateVerse(surah, ayah, { riwayah: QALUN, corpus, stopAt: target.index });
      expect(stopped.annotations.some((a) => a.rule === "izhar-riwayah" && a.range[0] === target.letters.at(-1)!.start)).toBe(false);
      if (target.index > 0) {
        const fresh = annotateVerse(surah, ayah, { riwayah: QALUN, corpus, stopAt: target.index - 1 });
        expect(fresh.annotations.some((a) => a.rule === "izhar-riwayah" && a.range[0] === target.letters.at(-1)!.start)).toBe(true);
      }
    }
    const near = tokenize("كِتَابْ فِي"), reading = resolveReading(near.text, readingInput(near, boundariesFor(near, {}, "continue")));
    expect(clearConsonantRules(reading, qalunClearConsonants)).toEqual([]);
  });
});
