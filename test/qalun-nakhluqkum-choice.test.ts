import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("the two transmitted ways of nakhluqkum", () => {
  it("names complete and incomplete merging, including at a stop", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const selected of ["complete", "partial"] as const) for (const stopAt of [undefined, 1, 0]) {
      const annotations = annotateVerse(77, 20, { corpus, riwayah: { ...QALUN, nakhluqkum: selected }, ...(stopAt === undefined ? {} : { stopAt }) }).annotations;
      const found = annotations.find((a) => a.rule === "idgham-mutaqaribayn" && a.wajh?.options.includes("partial"));
      expect(found?.wajh).toEqual({ selected, options: ["complete", "partial"] });
      expect(found?.citation).toEqual({ text: "shatibiyyah", lines: [139, 140] });
      if (selected === "partial") expect(found?.derivation).toContain("istiʿlāʾ");
    }
    const near = annotateVerse(68, 6, { corpus, riwayah: QALUN });
    const word = tokenize(near.text, { profile: "kfgqpc" }).words.find((w) => [...near.text].slice(w.start, w.end).join("").includes("أَي"))!;
    expect(near.annotations.some((a) => a.rule.startsWith("idgham-") && a.range[0] >= word.start && a.range[1] <= word.end)).toBe(false);
  });
});
