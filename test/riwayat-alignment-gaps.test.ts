import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";

const FILES = ["doori/DooriData_v09", "soosi/SoosiData09"].map((f) => `vendor/riwayat/kfgqpc/${f}.json`);
const tanzil = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
}));

describe.skipIf(!FILES.every((f) => existsSync(f)))("words placed by their neighbours", () => {
  it.each(FILES)("%s: every word has its lexical word but the two contractions the script writes apart", (file) => {
    const rows = JSON.parse(readFileSync(file, "utf8")) as { sura_no: number; aya_no: number }[], corpus = loadRiwayahCorpus(rows);
    const left = rows.flatMap(({ sura_no: s, aya_no: a }) => {
      const words = alignedTanzilWords(corpus, tanzil, s, a, true);
      return tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words.flatMap((w) => words?.[w.index] ? [] : [`${s}:${a}:${w.index}`]);
    });
    expect(left).toEqual(["72:16:0", "72:16:1", "73:20:20"]);
  });
  it("cuts a word the edition writes as two and joins two written as one", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(FILES[1]!, "utf8")));
    const letters = (s: number, a: number, w: number) => alignedTanzilWords(corpus, tanzil, s, a, true)?.[w]?.letters.map((l) => String.fromCodePoint(l.base)).join("");
    expect([letters(2, 76, 0), letters(2, 76, 1)]).toEqual(["أو", "لا"]);
    expect(letters(12, 11, 2)).toBe("مالك");
  });
});
