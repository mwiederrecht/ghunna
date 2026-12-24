import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { QALUN } from "../src/riwayah.js";
import { QALUN as fullExport } from "../src/index.js";
import { annotateQalunPartial } from "../src/riwayat/qalun/engine.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json";

describe("Qālūn descriptor and input profile", () => {
  it("exposes the chosen parameters and uses the registered annotation pass", () => {
    expect(fullExport).toBe(QALUN);
    expect(QALUN).toMatchObject({ inputProfile: "kfgqpc", maddMunfasil: 2, maddMuttasil: 4,
      maddLazim: 6, mimJam: "sukun", surahBoundary: "basmalah" });
    expect(annotateQalunPartial(tokenize("هَٰا۬نتُمْ", { profile: "kfgqpc" }))).toContainEqual(expect.objectContaining({rule: "hamzatayn-kalima"}));
    expect(() => annotate("هَٰا۬نتُمْ", { riwayah: QALUN })).toThrow(/use annotateVerse/);
  });

  it.skipIf(!existsSync(path))("tokenizes the supplied corpus with valid source ranges", () => {
    const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    expect(corpus.size).toBe(6214);
    const errors: string[] = [];
    for (const row of rows) {
      const text = corpus.get(row.sura_no, row.aya_no)!;
      try {
        const tokens = tokenize(text, { profile: "kfgqpc" });
        const length = [...text].length;
        for (const word of tokens.words) for (const letter of word.letters) {
          if (letter.start < 0 || letter.end <= letter.start || letter.end > length)
            errors.push(`${row.sura_no}:${row.aya_no}:range`);
        }
      } catch { errors.push(`${row.sura_no}:${row.aya_no}:tokenize`); }
    }
    expect(errors).toEqual([]);
  }, 60_000);
});
